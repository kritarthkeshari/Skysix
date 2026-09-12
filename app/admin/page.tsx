import Link from "next/link";
import { DollarSign, ShoppingCart, Users, Package, AlertTriangle, Clock, CheckCircle2, XCircle } from "lucide-react";
import { getDashboardStats } from "@/lib/server/dashboard-stats";
import { formatPrice } from "@/lib/format";
import SalesTrendChart from "@/components/admin/charts/SalesTrendChart";
import StatusBreakdownChart from "@/components/admin/charts/StatusBreakdownChart";
import TopProductsChart from "@/components/admin/charts/TopProductsChart";

const STAT_STYLE = {
  totalSales: { icon: DollarSign, tint: "bg-blue-50 text-[#1b5cb8]" },
  todaySales: { icon: DollarSign, tint: "bg-blue-50 text-[#1b5cb8]" },
  totalOrders: { icon: ShoppingCart, tint: "bg-indigo-50 text-indigo-600" },
  pendingOrders: { icon: Clock, tint: "bg-amber-50 text-amber-600" },
  completedOrders: { icon: CheckCircle2, tint: "bg-emerald-50 text-emerald-600" },
  cancelledOrders: { icon: XCircle, tint: "bg-red-50 text-red-600" },
  totalCustomers: { icon: Users, tint: "bg-purple-50 text-purple-600" },
  totalProducts: { icon: Package, tint: "bg-indigo-50 text-indigo-600" },
  lowStockProducts: { icon: AlertTriangle, tint: "bg-amber-50 text-amber-600" },
} as const;

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const primaryCards: { key: keyof typeof STAT_STYLE; label: string; value: string }[] = [
    { key: "totalSales", label: "Total Sales", value: formatPrice(stats.totalSales) },
    { key: "todaySales", label: "Today's Sales", value: formatPrice(stats.todaySales) },
    { key: "totalOrders", label: "Total Orders", value: String(stats.totalOrders) },
    { key: "totalCustomers", label: "Total Customers", value: String(stats.totalCustomers) },
  ];

  const secondaryCards: { key: keyof typeof STAT_STYLE; label: string; value: string }[] = [
    { key: "pendingOrders", label: "Pending Orders", value: String(stats.pendingOrders) },
    { key: "completedOrders", label: "Completed Orders", value: String(stats.completedOrders) },
    { key: "cancelledOrders", label: "Cancelled Orders", value: String(stats.cancelledOrders) },
    { key: "totalProducts", label: "Total Products", value: String(stats.totalProducts) },
    { key: "lowStockProducts", label: "Low Stock Products", value: String(stats.lowStockProducts) },
  ];

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {primaryCards.map(({ key, label, value }) => {
          const { icon: Icon, tint } = STAT_STYLE[key];
          return (
            <div
              key={key}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100/70 hover:shadow-md transition-shadow"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${tint}`}>
                <Icon size={18} strokeWidth={1.75} />
              </div>
              <p className="text-2xl font-semibold text-gray-800 tracking-tight">{value}</p>
              <p className="text-gray-400 text-xs font-medium mt-1.5">{label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {secondaryCards.map(({ key, label, value }) => {
          const { icon: Icon, tint } = STAT_STYLE[key];
          return (
            <div
              key={key}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100/70 hover:shadow-md transition-shadow flex items-center gap-3"
            >
              <div className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${tint}`}>
                <Icon size={15} strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <p className="text-base font-semibold text-gray-800 truncate">{value}</p>
                <p className="text-gray-400 text-[11px] font-medium truncate">{label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100/70 lg:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold text-gray-800">Sales Trend</h2>
            <span className="text-xs font-medium text-gray-400 bg-gray-50 px-2.5 py-1 rounded-full">Daily</span>
          </div>
          <SalesTrendChart data={stats.dailySales} periodLabel="days" ariaLabel="Daily sales trend, last 14 days" />
        </div>
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100/70">
          <h2 className="text-base font-semibold text-gray-800 mb-5">Order Status</h2>
          <StatusBreakdownChart data={stats.orderStatusBreakdown} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100/70">
          <h2 className="text-base font-semibold text-gray-800 mb-5">Sales Trend (Monthly)</h2>
          <SalesTrendChart
            data={stats.monthlySales}
            periodLabel="months"
            dateFormat={{ month: "short", year: "2-digit" }}
            ariaLabel="Monthly sales trend, last 12 months"
          />
        </div>
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100/70">
          <h2 className="text-base font-semibold text-gray-800 mb-5">Sales Trend (Yearly)</h2>
          <SalesTrendChart
            data={stats.yearlySales}
            periodLabel="years"
            dateFormat={{ year: "numeric" }}
            ariaLabel="Yearly sales trend, last 5 years"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100/70 mb-8">
        <h2 className="text-base font-semibold text-gray-800 mb-5">Customer Growth (Monthly)</h2>
        <SalesTrendChart
          data={stats.customerGrowth}
          periodLabel="months"
          dateFormat={{ month: "short", year: "2-digit" }}
          valueKind="count"
          totalLabel="new customers"
          ariaLabel="New customer signups, last 12 months"
        />
      </div>

      <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100/70 mb-8">
        <h2 className="text-base font-semibold text-gray-800 mb-5">Top Products by Revenue</h2>
        <TopProductsChart data={stats.topProducts} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/70 overflow-hidden">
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
