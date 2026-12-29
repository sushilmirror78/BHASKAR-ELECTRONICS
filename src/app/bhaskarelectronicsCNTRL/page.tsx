import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminControlPage() {
  const session = await getAdminSession();
  if (!session) redirect("/bhaskarelectronicsCNTRL/login");

  return <AdminDashboardClient adminUser={{ name: session.name, email: session.email, role: session.role }} />;
}
