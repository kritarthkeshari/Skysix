import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { Product } from "@/lib/server/models/Product";
import { User } from "@/lib/server/models/User";
import { serializeOrder } from "@/lib/server/serialize";

const TREND_DAYS = 14;
const TREND_MONTHS = 12;
const TREND_YEARS = 5;

export async function getDashboardStats() {
  await connectDB();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const trendStart = new Date(startOfToday);
  trendStart.setDate(trendStart.getDate() - (TREND_DAYS - 1));

  const monthStart = new Date(startOfToday);
  monthStart.setDate(1);
  monthStart.setMonth(monthStart.getMonth() - (TREND_MONTHS - 1));

  const yearStart = new Date(startOfToday);
  yearStart.setMonth(0, 1);
  yearStart.setFullYear(yearStart.getFullYear() - (TREND_YEARS - 1));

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
    dailySalesAgg,
    monthlySalesAgg,
    yearlySalesAgg,
    customerGrowthAgg,
    topProductsAgg,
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
    // Gross order value per day, last 14 days — cancelled orders excluded.
    Order.aggregate([
      { $match: { createdAt: { $gte: trendStart }, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: "$total" },
        },
      },
    ]),
    // Gross order value per month, last 12 months.
    Order.aggregate([
      { $match: { createdAt: { $gte: monthStart }, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          total: { $sum: "$total" },
        },
      },
    ]),
    // Gross order value per year, last 5 years.
    Order.aggregate([
      { $match: { createdAt: { $gte: yearStart }, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y", date: "$createdAt" } },
          total: { $sum: "$total" },
        },
      },
    ]),
    // New customer signups per month, last 12 months.
    User.aggregate([
      { $match: { role: "customer", createdAt: { $gte: monthStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
    ]),
    // Top 5 products by revenue across non-cancelled orders.
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.name", revenue: { $sum: "$items.subtotal" } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const dailySalesByDate = new Map(dailySalesAgg.map((row) => [row._id, row.total]));
  const dailySales: { date: string; total: number }[] = [];
  for (let i = 0; i < TREND_DAYS; i++) {
    const d = new Date(trendStart);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    dailySales.push({ date: key, total: dailySalesByDate.get(key) ?? 0 });
  }

  const monthlySalesByMonth = new Map(monthlySalesAgg.map((row) => [row._id, row.total]));
  const monthlySales: { date: string; total: number }[] = [];
  for (let i = 0; i < TREND_MONTHS; i++) {
    const d = new Date(monthStart);
    d.setMonth(d.getMonth() + i);
    const key = d.toISOString().slice(0, 7);
    monthlySales.push({ date: `${key}-01`, total: monthlySalesByMonth.get(key) ?? 0 });
  }

  const yearlySalesByYear = new Map(yearlySalesAgg.map((row) => [row._id, row.total]));
  const yearlySales: { date: string; total: number }[] = [];
  for (let i = 0; i < TREND_YEARS; i++) {
    const year = yearStart.getFullYear() + i;
    yearlySales.push({ date: `${year}-01-01`, total: yearlySalesByYear.get(String(year)) ?? 0 });
  }

  const customerGrowthByMonth = new Map(customerGrowthAgg.map((row) => [row._id, row.count]));
  const customerGrowth: { date: string; total: number }[] = [];
  for (let i = 0; i < TREND_MONTHS; i++) {
    const d = new Date(monthStart);
    d.setMonth(d.getMonth() + i);
    const key = d.toISOString().slice(0, 7);
    customerGrowth.push({ date: `${key}-01`, total: customerGrowthByMonth.get(key) ?? 0 });
  }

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
    dailySales,
    monthlySales,
    yearlySales,
    customerGrowth,
    topProducts: topProductsAgg.map((row) => ({ name: row._id as string, revenue: row.revenue as number })),
    orderStatusBreakdown: [
      { key: "good", label: "Delivered", count: completedOrders },
      { key: "warning", label: "In Progress", count: pendingOrders },
      { key: "critical", label: "Cancelled", count: cancelledOrders },
    ],
  };
}
