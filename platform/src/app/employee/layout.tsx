import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/PortalShell";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function EmployeePortalLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/signin");
  if (!["EMPLOYEE", "MANAGER", "SUPER_ADMIN"].includes(session.user.role)) redirect("/403");

  const navItems = [
    { href: "/employee", label: "My Tasks, Time & Updates" },
  ];

  return (
    <PortalShell
      portalName="Employee Portal"
      userEmail={session.user.email}
      userRole={session.user.role}
      navItems={navItems}
    >
      {children}
    </PortalShell>
  );
}
