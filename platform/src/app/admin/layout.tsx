import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/PortalShell";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/signin");
  if (session.user.role !== "SUPER_ADMIN" && session.user.role !== "MANAGER") redirect("/403");

  const navItems = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/leads", label: "Leads & Quotes" },
    { href: "/admin/projects", label: "Projects & Assignment" },
    { href: "/admin/team", label: "Team Management" },
    ...(session.user.role === "SUPER_ADMIN"
      ? [
          { href: "/admin/content", label: "Website CMS" },
          { href: "/admin/finance", label: "Finance & Invoices" },
          { href: "/admin/settings", label: "Audit Log & Settings" },
        ]
      : []),
    { href: "/admin/tickets", label: "Support Tickets" },
    { href: "/admin/reports", label: "Reports & CSV" },
  ];

  return (
    <PortalShell
      portalName="Admin & Manager Panel"
      userEmail={session.user.email}
      userRole={session.user.role}
      navItems={navItems}
    >
      {children}
    </PortalShell>
  );
}
