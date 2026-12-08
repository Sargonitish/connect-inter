import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } }).catch(() => null);
  const resolved = {
    companyName: settings?.companyName || "ApexForge Digital",
    email: settings?.email || "contact@apexforgedigital.com",
    phone: settings?.phone || "",
    whatsapp: settings?.whatsapp || "",
    address: settings?.address || "",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader companyName={resolved.companyName} />
      <main className="flex-1">{children}</main>
      <PublicFooter settings={resolved} />
    </div>
  );
}
