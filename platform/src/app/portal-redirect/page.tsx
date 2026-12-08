import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function PortalRedirectPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin");
  if (session.user.role === "SUPER_ADMIN" || session.user.role === "MANAGER") redirect("/admin");
  if (session.user.role === "EMPLOYEE") redirect("/employee");
  redirect("/portal");
}
