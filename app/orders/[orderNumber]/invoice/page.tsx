import { notFound, redirect } from "next/navigation";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { getCurrentUser } from "@/lib/server/auth";
import { serializeOrder } from "@/lib/server/serialize";
import { formatPrice } from "@/lib/format";
import PrintButton from "@/components/orders/PrintButton";

export const metadata = { title: "Invoice | Skyxis" };

export default async function InvoicePage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/orders/${orderNumber}/invoice`);

  await connectDB();
  const doc = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!doc) notFound();

  const isOwner = doc.user.toString() === user._id.toString();
  if (!isOwner && user.role !== "admin") notFound();

  const order = serializeOrder(doc);

  return (
    <main className="min-h-screen bg-white text-gray-900 py-10 px-4 print:py-0">
      <div className="w-full max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8 print:hidden">
          <span className="text-[#2b5ba3] font-bold text-xl tracking-widest">SKYXIS</span>
          <PrintButton />
        </div>

        <h1 className="text-2xl font-medium mb-1">Invoice</h1>
        <p className="text-sm text-gray-500 mb-6">
          Order <span className="font-mono">{order.orderNumber}</span> &middot;{" "}
          {new Date(order.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
        </p>

        <div className="grid grid-cols-2 gap-6 mb-8 text-sm">
          <div>
            <p className="text-gray-400 uppercase text-xs font-medium mb-1">Billed To</p>
            <p className="font-medium">{order.address.name}</p>
            <p className="text-gray-600">
              {order.address.house}, {order.address.street}
            </p>
            <p className="text-gray-600">
              {order.address.city}, {order.address.state} {order.address.pinCode}
            </p>
            <p className="text-gray-600">{order.address.country}</p>
            <p className="text-gray-600 mt-1">{order.address.mobile}</p>
          </div>
          <div>
            <p className="text-gray-400 uppercase text-xs font-medium mb-1">Payment</p>
            <p className="text-gray-600">
              Method: {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online (Razorpay)"}
            </p>
            <p className="text-gray-600 capitalize">Status: {order.paymentStatus}</p>
            <p className="text-gray-400 uppercase text-xs font-medium mt-3 mb-1">Email</p>
            <p className="text-gray-600">{order.email}</p>
          </div>
        </div>

        <table className="w-full text-sm mb-8">
          <thead>
            <tr className="text-left text-gray-400 text-xs border-b border-gray-200">
              <th className="py-2 font-medium">Item</th>
              <th className="py-2 font-medium text-right">Qty</th>
              <th className="py-2 font-medium text-right">Price</th>
              <th className="py-2 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, i) => (
              <tr key={i} className="border-b border-gray-100">
                <td className="py-3">
                  <p className="font-medium">{item.name}</p>
                  {Object.keys(item.selectedVariants).length > 0 && (
                    <p className="text-xs text-gray-400">
                      {Object.entries(item.selectedVariants)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(", ")}
                    </p>
                  )}
                </td>
                <td className="py-3 text-right">{item.quantity}</td>
                <td className="py-3 text-right">{formatPrice(item.price)}</td>
                <td className="py-3 text-right font-medium">{formatPrice(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex flex-col items-end gap-1.5 text-sm mb-10">
          <div className="flex justify-between w-56">
            <span className="text-gray-500">Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between w-56 text-[#10b981]">
              <span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span>
              <span>&minus;{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between w-56">
            <span className="text-gray-500">Shipping</span>
            <span>{order.deliveryFee === 0 ? "Free" : formatPrice(order.deliveryFee)}</span>
          </div>
          {order.tax > 0 && (
            <div className="flex justify-between w-56">
              <span className="text-gray-500">Tax</span>
              <span>{formatPrice(order.tax)}</span>
            </div>
          )}
          <div className="flex justify-between w-56 font-semibold text-base pt-2 border-t border-gray-200">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <p className="text-xs text-gray-400 text-center">Thank you for shopping with Skyxis.</p>
      </div>
    </main>
  );
}
