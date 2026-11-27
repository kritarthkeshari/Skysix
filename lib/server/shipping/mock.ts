import crypto from "crypto";
import type {
  CreateShipmentInput,
  CreatedShipment,
  RateQuote,
  ServiceabilityResult,
  ShippingProvider,
  TrackingUpdate,
} from "@/lib/server/shipping/types";

/**
 * Deterministic in-process stand-in for a real carrier, used whenever Shiprocket isn't configured.
 * It lets the whole shipment flow (create → AWB → label → track → cancel) run in development and
 * tests without any credentials or network calls. Its AWB/shipment ids are derived from the order
 * number so repeated calls are stable, and tracking reports "in_transit" so the pipeline is visible.
 * It never claims to deliver on its own — an admin advances/marks delivery, or you wire a real carrier.
 */
export class MockShippingProvider implements ShippingProvider {
  readonly name = "mock";

  async checkServiceability(): Promise<ServiceabilityResult> {
    return { serviceable: true, estimatedDays: 4, courierCount: 1 };
  }

  async getRate(_o: string, _d: string, weightKg: number, cod: boolean): Promise<RateQuote> {
    // Simple weight-based fake freight so the number looks plausible in dev.
    const amount = Math.round(50 + weightKg * 40 + (cod ? 20 : 0));
    return { available: true, amount, courierName: "Mock Express", estimatedDays: 4 };
  }

  async createShipment(input: CreateShipmentInput): Promise<CreatedShipment> {
    const hash = crypto.createHash("sha1").update(input.orderNumber).digest("hex").slice(0, 10).toUpperCase();
    return {
      provider: this.name,
      shipmentId: `MOCK-${hash}`,
      awb: `MOCKAWB${hash}`,
      courierName: "Mock Express",
      labelUrl: `https://example.com/mock-label/${hash}.pdf`,
      trackingUrl: `https://example.com/mock-track/MOCKAWB${hash}`,
      status: "awb_assigned",
    };
  }

  async cancelShipment(): Promise<void> {
    // No-op: nothing to cancel against a fake carrier.
  }

  async track(awb: string): Promise<TrackingUpdate | null> {
    return { awb, status: "in_transit", rawStatus: "In Transit (mock)", location: "Mock Sorting Hub", at: new Date() };
  }
}
