import { shippingConfig } from "@/lib/server/shipping/config";
import { normalizeCarrierStatus } from "@/lib/server/shipping/status-map";
import type {
  CreateShipmentInput,
  CreatedShipment,
  RateQuote,
  ServiceabilityResult,
  ShipmentRef,
  ShippingProvider,
  TrackingUpdate,
} from "@/lib/server/shipping/types";

const API_BASE = "https://apiv2.shiprocket.in/v1/external";

// Shiprocket login tokens are valid for ~10 days; cache in-process and refresh a little early.
let cachedToken: { value: string; expiresAt: number } | null = null;

interface ServiceabilityCourier {
  courier_name: string;
  rate: number;
  estimated_delivery_days?: string;
  etd?: string;
}

/**
 * Shiprocket adapter. Implements the carrier-agnostic {@link ShippingProvider} contract against
 * Shiprocket's v2 external API. Not exercised live in this environment (no credentials), so all
 * responses are parsed defensively. A 401 triggers one transparent re-login and retry.
 */
export class ShiprocketProvider implements ShippingProvider {
  readonly name = "shiprocket";

  private async login(): Promise<string> {
    const { shiprocket } = shippingConfig();
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: shiprocket.email, password: shiprocket.password }),
    });
    if (!res.ok) throw new Error(`Shiprocket login failed (${res.status}).`);
    const data = (await res.json()) as { token?: string };
    if (!data.token) throw new Error("Shiprocket login returned no token.");
    cachedToken = { value: data.token, expiresAt: Date.now() + 9 * 24 * 60 * 60 * 1000 };
    return data.token;
  }

  private async token(): Promise<string> {
    if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
    return this.login();
  }

  private async request<T>(path: string, init: RequestInit = {}, retryOn401 = true): Promise<T> {
    const token = await this.token();
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(init.headers ?? {}),
      },
    });
    if (res.status === 401 && retryOn401) {
      cachedToken = null;
      return this.request<T>(path, init, false);
    }
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Shiprocket ${path} failed (${res.status}): ${body.slice(0, 300)}`);
    }
    return (await res.json()) as T;
  }

  private cheapestCourier(couriers: ServiceabilityCourier[]): ServiceabilityCourier | null {
    return couriers.length ? [...couriers].sort((a, b) => Number(a.rate) - Number(b.rate))[0] : null;
  }

  private async serviceability(
    originPin: string,
    destPin: string,
    weightKg: number,
    cod: boolean
  ): Promise<ServiceabilityCourier[]> {
    const params = new URLSearchParams({
      pickup_postcode: originPin,
      delivery_postcode: destPin,
      weight: String(weightKg),
      cod: cod ? "1" : "0",
    });
    const data = await this.request<{ data?: { available_courier_companies?: ServiceabilityCourier[] } }>(
      `/courier/serviceability/?${params.toString()}`,
      { method: "GET" }
    );
    return data.data?.available_courier_companies ?? [];
  }

  async checkServiceability(
    originPin: string,
    destPin: string,
    weightKg: number,
    cod: boolean
  ): Promise<ServiceabilityResult> {
    const couriers = await this.serviceability(originPin, destPin, weightKg, cod);
    const cheapest = this.cheapestCourier(couriers);
    return {
      serviceable: couriers.length > 0,
      estimatedDays: cheapest?.estimated_delivery_days ? Number(cheapest.estimated_delivery_days) : undefined,
      courierCount: couriers.length,
    };
  }

  async getRate(originPin: string, destPin: string, weightKg: number, cod: boolean): Promise<RateQuote> {
    const couriers = await this.serviceability(originPin, destPin, weightKg, cod);
    const cheapest = this.cheapestCourier(couriers);
    if (!cheapest) return { available: false, amount: 0 };
    return {
      available: true,
      amount: Math.round(Number(cheapest.rate)),
      courierName: cheapest.courier_name,
      estimatedDays: cheapest.estimated_delivery_days ? Number(cheapest.estimated_delivery_days) : undefined,
    };
  }

  async createShipment(input: CreateShipmentInput): Promise<CreatedShipment> {
    const { pickupLocation } = shippingConfig();
    const [firstName, ...rest] = input.to.name.split(" ");

    // 1) Register the order with Shiprocket.
    const created = await this.request<{ order_id: number; shipment_id: number; status?: string }>(
      "/orders/create/adhoc",
      {
        method: "POST",
        body: JSON.stringify({
          order_id: input.orderNumber,
          order_date: input.placedAt.toISOString().slice(0, 10),
          pickup_location: pickupLocation,
          billing_customer_name: firstName,
          billing_last_name: rest.join(" ") || firstName,
          billing_address: `${input.to.address}`,
          billing_city: input.to.city,
          billing_pincode: input.to.pinCode,
          billing_state: input.to.state,
          billing_country: input.to.country,
          billing_email: `orders+${input.orderNumber}@skyxis.com`,
          billing_phone: input.to.phone,
          shipping_is_billing: true,
          order_items: input.items.map((i) => ({
            name: i.name,
            sku: i.sku,
            units: i.quantity,
            selling_price: i.price,
          })),
          payment_method: input.paymentMethod === "cod" ? "COD" : "Prepaid",
          sub_total: input.subtotal,
          length: input.dimensionsCm.length,
          breadth: input.dimensionsCm.breadth,
          height: input.dimensionsCm.height,
          weight: input.weightKg,
        }),
      }
    );

    const shipmentId = String(created.shipment_id);
    const carrierOrderId = String(created.order_id);

    // 2) Assign an AWB (tracking number) — failures here leave a created-but-unlabelled shipment,
    //    which the admin can retry; we still return what we have.
    let awb: string | undefined;
    let courierName: string | undefined;
    try {
      const assigned = await this.request<{
        response?: { data?: { awb_code?: string; courier_name?: string } };
      }>("/courier/assign/awb", { method: "POST", body: JSON.stringify({ shipment_id: created.shipment_id }) });
      awb = assigned.response?.data?.awb_code ? String(assigned.response.data.awb_code) : undefined;
      courierName = assigned.response?.data?.courier_name;
    } catch (err) {
      console.error(`Shiprocket AWB assignment failed for ${input.orderNumber}:`, err);
    }

    // 3) Generate a shipping label (best-effort).
    let labelUrl: string | undefined;
    if (awb) {
      try {
        const label = await this.request<{ label_url?: string }>("/courier/generate/label", {
          method: "POST",
          body: JSON.stringify({ shipment_id: [created.shipment_id] }),
        });
        labelUrl = label.label_url;
      } catch (err) {
        console.error(`Shiprocket label generation failed for ${input.orderNumber}:`, err);
      }
    }

    return {
      provider: this.name,
      shipmentId,
      carrierOrderId,
      awb,
      courierName,
      labelUrl,
      trackingUrl: awb ? `https://shiprocket.co/tracking/${awb}` : undefined,
      status: awb ? "awb_assigned" : "created",
    };
  }

  async cancelShipment(ref: ShipmentRef): Promise<void> {
    const id = ref.carrierOrderId ?? ref.shipmentId;
    await this.request("/orders/cancel", { method: "POST", body: JSON.stringify({ ids: [Number(id) || id] }) });
  }

  async track(awb: string): Promise<TrackingUpdate | null> {
    const data = await this.request<{
      tracking_data?: {
        shipment_status?: string;
        shipment_track?: { current_status?: string }[];
        shipment_track_activities?: { location?: string; activity?: string; status?: string }[];
      };
    }>(`/courier/track/awb/${encodeURIComponent(awb)}`, { method: "GET" });
    const raw =
      data.tracking_data?.shipment_track?.[0]?.current_status ||
      (data.tracking_data?.shipment_status != null ? String(data.tracking_data.shipment_status) : "");
    if (!raw) return null;
    // The activity feed is newest-first; take the latest location when the carrier reports one.
    const location = data.tracking_data?.shipment_track_activities?.[0]?.location || undefined;
    return { awb, status: normalizeCarrierStatus(raw), rawStatus: raw, location, at: new Date() };
  }
}
