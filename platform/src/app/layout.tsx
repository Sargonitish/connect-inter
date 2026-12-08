import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { prisma } from "@/lib/prisma";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } }).catch(() => null);
  return {
    title: {
      default: settings?.seoTitle || "ApexForge Digital — Software, Web, App & AI Solutions",
      template: `%s | ${settings?.companyName || "ApexForge Digital"}`,
    },
    description:
      settings?.seoDescription ||
      "Custom web development, mobile apps, UI/UX design, software engineering, and AI automation.",
    openGraph: {
      type: "website",
      title: settings?.seoTitle || "ApexForge Digital",
      description: settings?.seoDescription || "Engineering Digital Products That Scale",
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
