import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/PortalShell";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/signin");
  if (session.user.role !== "CLIENT") redirect("/403");

  const navItems = [
    { href: "/portal", label: "My Dashboard & Projects" },
    { href: "/quote", label: "Submit New Inquiry" },
  ];

  return (
    <PortalShell
      portalName="Client Portal"
      userEmail={session.user.email}
      userRole={session.user.role}
      navItems={navItems}
    >
      {children}
    </PortalShell>
  );
}
