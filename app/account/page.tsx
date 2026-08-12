import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { serializeOrder } from "@/lib/server/serialize";
import AccountClient from "@/components/account/AccountClient";
import { Address } from "@/lib/api/addresses";

export const metadata = { title: "My Account | Skyxis" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  await connectDB();
  const orderDocs = await Order.find({ user: user._id }).sort({ createdAt: -1 });

  const addresses: Address[] = user.addresses.map((a) => ({
    _id: a._id!.toString(),
    name: a.name,
    mobile: a.mobile,
    house: a.house,
    street: a.street,
    city: a.city,
    state: a.state,
    country: a.country,
    pinCode: a.pinCode,
    isDefault: a.isDefault ?? false,
  }));

  return (
    <AccountClient
      user={{ name: user.name, email: user.email, phone: user.phone ?? "", avatarUrl: user.avatarUrl ?? "" }}
      initialAddresses={addresses}
      initialOrders={orderDocs.map(serializeOrder)}
    />
  );
}
