import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import CheckoutClient from "@/components/checkout/CheckoutClient";
import { Address } from "@/lib/api/addresses";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/checkout");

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
    <CheckoutClient
      initialAddresses={addresses}
      userEmail={user.email}
      userName={user.name}
      userPhone={user.phone ?? undefined}
    />
  );
}
