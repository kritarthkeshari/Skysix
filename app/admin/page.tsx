import Link from "next/link";
import { DollarSign, ShoppingCart, Users, Package, AlertTriangle, Clock, CheckCircle2, XCircle } from "lucide-react";
import { getDashboardStats } from "@/lib/server/dashboard-stats";
import { formatPrice } from "@/lib/format";
import SalesTrendChart from "@/components/admin/charts/SalesTrendChart";
import StatusBreakdownChart from "@/components/admin/charts/StatusBreakdownChart";
import TopProductsChart from "@/components/admin/charts/TopProductsChart";

const STAT_ICONS = {
  totalSales: DollarSign,
  todaySales: DollarSign,
  totalOrders: ShoppingCart,
  pendingOrders: Clock,
  completedOrders: CheckCircle2,
  cancelledOrders: XCircle,
  totalCustomers: Users,
  totalProducts: Package,
  lowStockProducts: AlertTriangle,
} as const;

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const cards: { key: keyof typeof STAT_ICONS; label: string; value: string }[] = [
    { key: "totalSales", label: "Total Sales", value: formatPrice(stats.totalSales) },
    { key: "todaySales", label: "Today's Sales", value: formatPrice(stats.todaySales) },
    { key: "totalOrders", label: "Total Orders", value: String(stats.totalOrders) },
    { key: "pendingOrders", label: "Pending Orders", value: String(stats.pendingOrders) },
    { key: "completedOrders", label: "Completed Orders", value: String(stats.completedOrders) },
    { key: "cancelledOrders", label: "Cancelled Orders", value: String(stats.cancelledOrders) },
    { key: "totalCustomers", label: "Total Customers", value: String(stats.totalCustomers) },
    { key: "totalProducts", label: "Total Products", value: String(stats.totalProducts) },
    { key: "lowStockProducts", label: "Low Stock Products", value: String(stats.lowStockProducts) },
  ];

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map(({ key, label, value }) => {
          const Icon = STAT_ICONS[key];
          return (
            <div key={key} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-2">
                <Icon size={14} strokeWidth={1.75} />
                {label}
              </div>
              <p className="text-xl md:text-2xl font-semibold text-gray-800">{value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-medium text-gray-800 mb-4">Sales Trend (Daily)</h2>
          <SalesTrendChart data={stats.dailySales} periodLabel="days" ariaLabel="Daily sales trend, last 14 days" />
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-medium text-gray-800 mb-4">Order Status</h2>
          <StatusBreakdownChart data={stats.orderStatusBreakdown} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-medium text-gray-800 mb-4">Sales Trend (Monthly)</h2>
          <SalesTrendChart
            data={stats.monthlySales}
            periodLabel="months"
            dateFormat={{ month: "short", year: "2-digit" }}
            ariaLabel="Monthly sales trend, last 12 months"
          />
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-medium text-gray-800 mb-4">Sales Trend (Yearly)</h2>
          <SalesTrendChart
            data={stats.yearlySales}
            periodLabel="years"
            dateFormat={{ year: "numeric" }}
            ariaLabel="Yearly sales trend, last 5 years"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm mb-8">
        <h2 className="text-sm font-medium text-gray-800 mb-4">Customer Growth (Monthly)</h2>
        <SalesTrendChart
          data={stats.customerGrowth}
          periodLabel="months"
          dateFormat={{ month: "short", year: "2-digit" }}
          valueKind="count"
          totalLabel="new customers"
          ariaLabel="New customer signups, last 12 months"
        />
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm mb-8">
        <h2 className="text-sm font-medium text-gray-800 mb-4">Top Products by Revenue</h2>
        <TopProductsChart data={stats.topProducts} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-medium text-gray-800">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 text-xs">
                <th className="px-6 py-3 font-medium">Order</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Payment</th>
                <th className="px-6 py-3 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((order) => (
                <tr key={order.id} className="border-t border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3">
                    <Link
                      href={`/admin/orders/${order.orderNumber}`}
                      className="font-mono text-[#1b5cb8] hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-gray-600">{order.email}</td>
                  <td className="px-6 py-3 capitalize text-gray-600">{order.status.replace("_", " ")}</td>
                  <td className="px-6 py-3 capitalize text-gray-600">{order.paymentStatus}</td>
                  <td className="px-6 py-3 text-right font-medium text-gray-800">{formatPrice(order.total)}</td>
                </tr>
              ))}
              {stats.recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
