import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, withApiHandler } from "@/lib/server/api-helpers";

/**
 * Payments are a projection of Orders — every order carries exactly one payment attempt
 * (razorpayOrderId/razorpayPaymentId + paymentStatus), so there's no separate Payment
 * collection to keep in sync. This is the admin-facing "Payment ID / Order ID / Customer /
 * Method / Amount / Status / Date" ledger from the PRD.
 */
export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  await connectDB();

  const filter: Record<string, unknown> = {};
  const paymentStatus = searchParams.get("paymentStatus");
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  const paymentMethod = searchParams.get("paymentMethod");
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  const search = searchParams.get("search");
  if (search) filter.$or = [{ orderNumber: new RegExp(search, "i") }, { email: new RegExp(search, "i") }];

  const [docs, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Order.countDocuments(filter),
  ]);

  return jsonOk({
    payments: docs.map((o) => ({
      paymentId: o.razorpayPaymentId || `COD-${o.orderNumber}`,
      orderNumber: o.orderNumber,
      customerEmail: o.email,
      method: o.paymentMethod,
      amount: o.total,
      status: o.paymentStatus,
      transactionDate: (o.createdAt as unknown as Date).toISOString(),
    })),
    total,
    page,
    pageSize,
  });
});
