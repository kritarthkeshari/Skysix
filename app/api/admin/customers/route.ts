import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { Order } from "@/lib/server/models/Order";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  const search = searchParams.get("search");
  await connectDB();

  const filter: Record<string, unknown> = { role: "customer" };
  if (search) filter.$or = [{ name: new RegExp(search, "i") }, { email: new RegExp(search, "i") }];

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    User.countDocuments(filter),
  ]);

  const customers = await Promise.all(
    users.map(async (u) => {
      const orders = await Order.find({ user: u._id });
      const totalSpending = orders
        .filter((o) => o.paymentStatus === "successful" || o.paymentMethod === "cod")
        .reduce((sum, o) => sum + o.total, 0);
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        mobile: u.phone ?? "",
        registrationDate: (u.createdAt as unknown as Date).toISOString(),
        totalOrders: orders.length,
        totalSpending,
        status: u.status,
      };
    })
  );

  return jsonOk({ customers, total, page, pageSize });
});
