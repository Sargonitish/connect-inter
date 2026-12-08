import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const routes = [
    "",
    "/services",
    "/projects",
    "/how-we-work",
    "/pricing",
    "/about",
    "/testimonials",
    "/blog",
    "/faq",
    "/contact",
    "/quote",
  ];
  return routes.map((r) => ({ url: `${base}${r}`, lastModified: new Date() }));
}
