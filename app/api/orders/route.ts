import { connectDB } from "@/lib/server/db";
import { Product } from "@/lib/server/models/Product";
import { Order } from "@/lib/server/models/Order";
import { Coupon } from "@/lib/server/models/Coupon";
import { getSettings } from "@/lib/server/models/Settings";
import { requireAdmin, requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, paginationFromSearchParams, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder, serializeProduct } from "@/lib/server/serialize";
import { orderCreateSchema } from "@/lib/server/schemas";
import { validateCouponForOrder, CouponLineItem } from "@/lib/server/coupon-validate";
import { generateOrderNumber } from "@/lib/server/order-number";
import { cashfreeMode, createCashfreeOrder, isCashfreeConfigured, toCashfreePhone } from "@/lib/server/cashfree";
import { getShippingProvider, isCarrierLive, shippingConfig } from "@/lib/server/shipping";
import { parseWeightKg } from "@/lib/server/shipping/package";
import { estimateDeliveryDate } from "@/lib/server/shipping/estimate";
import { getEffectivePrice, resolveVariantLabels } from "@/lib/products";
import { getDeliveryFee } from "@/lib/cart";
import { adjustStock } from "@/lib/server/stock";

export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const admin = searchParams.get("admin") === "true";
  await connectDB();

  if (admin) {
    await requireAdmin();
    const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
    const filter: Record<string, unknown> = {};
    const status = searchParams.get("status");
    if (status) filter.status = status;
    const paymentStatus = searchParams.get("paymentStatus");
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    const search = searchParams.get("search");
    if (search) {
      // Escape regex metacharacters: match the term literally, no injection/ReDoS.
      const term = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ orderNumber: new RegExp(term, "i") }, { email: new RegExp(term, "i") }];
    }
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    if (dateFrom || dateTo) {
      const createdAt: Record<string, Date> = {};
      if (dateFrom) createdAt.$gte = new Date(dateFrom);
      if (dateTo) createdAt.$lte = new Date(`${dateTo}T23:59:59.999Z`);
      filter.createdAt = createdAt;
    }
    const amountMin = searchParams.get("amountMin");
    const amountMax = searchParams.get("amountMax");
    if (amountMin || amountMax) {
      const total: Record<string, number> = {};
      if (amountMin) total.$gte = Number(amountMin);
      if (amountMax) total.$lte = Number(amountMax);
      filter.total = total;
    }

    const [docs, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
      Order.countDocuments(filter),
    ]);
    return jsonOk({ orders: docs.map(serializeOrder), total, page, pageSize });
  }

  const user = await requireUser();
  const docs = await Order.find({ user: user._id }).sort({ createdAt: -1 });
  return jsonOk({ orders: docs.map(serializeOrder) });
});

export const POST = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const data = await parseBody(request, orderCreateSchema);
  await connectDB();

  if (data.items.length === 0) throw new ApiError(400, "Your cart is empty.");

  if (data.paymentMethod === "cashfree" && !isCashfreeConfigured()) {
    throw new ApiError(503, "Online payment is temporarily unavailable. Please choose Cash on Delivery.");
  }

  const address = data.addressId ? user.addresses.id(data.addressId) : data.address;
  if (!address) throw new ApiError(400, "A shipping address is required.");

  const settings = await getSettings();

  if (settings.deliveryZones.length > 0) {
    const pinCode = data.addressId ? user.addresses.id(data.addressId)?.pinCode : data.address?.pinCode;
    const serviceable = pinCode && settings.deliveryZones.some((z) => pinCode.startsWith(z.pinPrefix));
    if (!serviceable) {
      throw new ApiError(400, "We don't currently deliver to this PIN/ZIP code. Please try a different address.");
    }
  }

  const orderItems: {
    productSlug: string;
    name: string;
    image?: string;
    price: number;
    quantity: number;
    selectedVariants: Record<string, string>;
    subtotal: number;
    taxRatePercent: number;
    warrantyMonths: number;
  }[] = [];
  const couponLineItems: CouponLineItem[] = [];
  let totalWeightKg = 0;

  for (const item of data.items) {
    const productDoc = await Product.findOne({ slug: item.slug, status: "active" });
    if (!productDoc) throw new ApiError(400, `Product "${item.slug}" is no longer available.`);
    if (productDoc.stock < item.quantity) {
      throw new ApiError(400, `"${productDoc.name}" only has ${productDoc.stock} left in stock.`);
    }
    const product = serializeProduct(productDoc);
    const price = getEffectivePrice(product, item.selectedVariants);
    const lineSubtotal = price * item.quantity;
    orderItems.push({
      productSlug: product.slug,
      name: product.name,
      image: product.images[0]?.src,
      price,
      quantity: item.quantity,
      selectedVariants: resolveVariantLabels(product, item.selectedVariants),
      subtotal: lineSubtotal,
      // A product-level tax rate overrides the store default; 0 means "use the store rate".
      taxRatePercent: productDoc.tax && productDoc.tax > 0 ? productDoc.tax : settings.taxRatePercent,
      warrantyMonths: productDoc.warrantyMonths ?? 0,
    });
    couponLineItems.push({ slug: product.slug, category: product.category, subtotal: lineSubtotal });
    totalWeightKg += (parseWeightKg(productDoc.weight) ?? shippingConfig().defaultWeightKg) * item.quantity;
  }

  const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0);

  let discount = 0;
  let couponCode: string | undefined;
  if (data.couponCode) {
    const coupon = await Coupon.findOne({ code: data.couponCode.toUpperCase() });
    discount = validateCouponForOrder(coupon, subtotal, user._id.toString(), couponLineItems);
    couponCode = coupon!.code;
  }

  // Tax computed per line at that product's own rate, over its share of the subtotal net of
  // discount (discount is spread proportionally across lines by their share of the subtotal).
  const tax = Math.round(
    orderItems.reduce((sum, item) => {
      const discountShare = subtotal > 0 ? (discount * item.subtotal) / subtotal : 0;
      const taxable = Math.max(0, item.subtotal - discountShare);
      return sum + (taxable * item.taxRatePercent) / 100;
    }, 0)
  );

  let deliveryFee = getDeliveryFee(subtotal - discount, settings.shippingFee, settings.freeShippingThreshold);
  // Free-shipping promo (deliveryFee === 0) always wins. Otherwise, when a live carrier is
  // configured, quote the real freight for this destination and weight; fall back to the flat fee
  // if the carrier is unreachable or doesn't service the pin, so checkout never hard-fails on it.
  if (deliveryFee > 0 && isCarrierLive()) {
    try {
      const cfg = shippingConfig();
      const quote = await getShippingProvider().getRate(
        cfg.originPinCode,
        address.pinCode,
        totalWeightKg,
        data.paymentMethod === "cod",
        subtotal - discount
      );
      if (quote.available) deliveryFee = quote.amount;
    } catch (err) {
      console.error("Shipping rate lookup failed; using flat fee:", err);
    }
  }
  const total = subtotal - discount + deliveryFee + tax;
  const orderNumber = generateOrderNumber();
  const estimatedDeliveryAt = estimateDeliveryDate(settings, address.pinCode);

  // Reserve stock now, at order placement (not deferred to payment success).
  for (const item of orderItems) {
    await adjustStock(item.productSlug, -item.quantity, "order", `Order ${orderNumber}`);
  }

  if (couponCode) {
    await Coupon.updateOne({ code: couponCode }, { $inc: { usedCount: 1, [`usedBy.${user._id.toString()}`]: 1 } });
  }

  const order = await Order.create({
    orderNumber,
    user: user._id,
    email: user.email,
    items: orderItems,
    address: {
      name: address.name,
      mobile: address.mobile,
      house: address.house,
      street: address.street,
      city: address.city,
      state: address.state,
      country: address.country,
      pinCode: address.pinCode,
    },
    subtotal,
    discount,
    couponCode,
    deliveryFee,
    tax,
    total,
    paymentMethod: data.paymentMethod,
    paymentStatus: "pending",
    status: "placed",
    statusHistory: [{ status: "placed", at: new Date() }],
    estimatedDeliveryAt,
  });

  if (data.paymentMethod === "cod") {
    return jsonOk({ order: serializeOrder(order) }, 201);
  }

  // Cashfree: create the gateway order and hand the client the payment_session_id to open checkout.
  // The Cashfree order_id is unique per attempt so retries don't collide with a used/expired one.
  const cashfreeOrderId = `${orderNumber}-${Date.now().toString(36).toUpperCase()}`;
  const siteUrl = process.env.SITE_URL?.replace(/\/$/, "");
  const cfOrder = await createCashfreeOrder({
    orderId: cashfreeOrderId,
    amount: total,
    customer: {
      id: user._id.toString(),
      name: address.name,
      email: user.email,
      phone: toCashfreePhone(address.mobile),
    },
    returnUrl: siteUrl ? `${siteUrl}/orders/${orderNumber}` : undefined,
    notifyUrl: siteUrl ? `${siteUrl}/api/payments/cashfree/webhook` : undefined,
  });
  order.cashfreeOrderId = cashfreeOrderId;
  order.cfOrderId = cfOrder.cf_order_id;
  await order.save();

  return jsonOk(
    { order: serializeOrder(order), paymentSessionId: cfOrder.payment_session_id, paymentMode: cashfreeMode() },
    201
  );
});
