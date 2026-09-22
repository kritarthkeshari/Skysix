import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = { title: "Admin | Skyxis" };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/");

  return <AdminShell adminName={user.name}>{children}</AdminShell>;
}
