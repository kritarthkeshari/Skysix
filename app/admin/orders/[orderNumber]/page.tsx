import { notFound } from "next/navigation";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { serializeOrder } from "@/lib/server/serialize";
import OrderDetailClient from "@/components/admin/OrderDetailClient";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  await connectDB();
  const doc = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!doc) notFound();

  return <OrderDetailClient order={serializeOrder(doc)} />;
}
