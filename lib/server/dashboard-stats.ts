import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { Product } from "@/lib/server/models/Product";
import { User } from "@/lib/server/models/User";
import { serializeOrder } from "@/lib/server/serialize";

export async function getDashboardStats() {
  await connectDB();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    revenueAgg,
    todayRevenueAgg,
    recentOrders,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({
      status: { $in: ["placed", "confirmed", "processing", "packed", "shipped", "out_for_delivery"] },
    }),
    Order.countDocuments({ status: "delivered" }),
    Order.countDocuments({ status: "cancelled" }),
    User.countDocuments({ role: "customer" }),
    Product.countDocuments(),
    Product.countDocuments({ stock: { $lte: 10, $gt: 0 } }),
    Order.aggregate([
      { $match: { paymentStatus: "successful" } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Order.aggregate([
      { $match: { paymentStatus: "successful", createdAt: { $gte: startOfToday } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(8),
  ]);

  return {
    totalSales: revenueAgg[0]?.total ?? 0,
    todaySales: todayRevenueAgg[0]?.total ?? 0,
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    recentOrders: recentOrders.map(serializeOrder),
  };
}
