import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Layers, ShieldCheck, Sparkles, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, services, featuredProjects, testimonials] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.portfolioProject.findMany({ where: { published: true, featured: true }, take: 3 }),
    prisma.testimonial.findMany({ where: { approved: true, allowPublish: true }, take: 3 }),
  ]);

  const companyName = settings?.companyName || "ApexForge Digital";
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: companyName,
    email: settings?.email,
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />

      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 px-4 py-24 text-white sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium">
            <Sparkles size={14} className="text-blue-300" />
            <span>{settings?.tagline || "Engineering Digital Products That Scale"}</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
            {companyName}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
            {settings?.valueProposition}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/quote"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-blue-500"
            >
              <span>Request a Quote</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-xl border border-white/30 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="border-b border-slate-200 bg-white px-4 py-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 text-center md:grid-cols-4">
          {[
            { icon: ShieldCheck, label: "Security-First RBAC & Audit Logs" },
            { icon: Code2, label: "Type-Safe Modern Architecture" },
            { icon: Layers, label: "Full Client & Team Lifecycle" },
            { icon: CheckCircle2, label: "WCAG 2.2 AA Accessible UI" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <Icon size={22} className="text-blue-600 dark:text-blue-400" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services */}
      <section className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold">Core Services</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              End-to-end engineering, design, and AI automation managed in one unified platform.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <Link
                key={svc.id}
                href={`/services/${svc.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="text-lg font-bold group-hover:text-blue-600">{svc.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{svc.summary}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                  <span>Learn more</span>
                  <ArrowRight size={13} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects (only rendered when published in DB) */}
      {featuredProjects.length > 0 && (
        <section className="bg-slate-100 px-4 py-20 sm:px-6 dark:bg-slate-900/50">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold">Featured Projects</h2>
              <Link href="/projects" className="text-sm font-semibold text-blue-600">View all</Link>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {featuredProjects.map((p) => (
                <Link key={p.id} href={`/projects/${p.slug}`} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-lg font-bold">{p.name}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{p.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials (only rendered when approved in DB) */}
      {testimonials.length > 0 && (
        <section className="px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-3xl font-bold">Client Feedback</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex gap-1 text-amber-500">
                    {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}
                  </div>
                  <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">&ldquo;{t.feedback}&rdquo;</p>
                  <div className="mt-4 text-xs font-semibold">{t.clientName} {t.companyName ? `• ${t.companyName}` : ""}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How We Work & Final CTA */}
      <section className="bg-blue-600 px-4 py-16 text-center text-white sm:px-6">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold">Ready to Start Your Project?</h2>
          <p className="mt-3 text-blue-100">
            Submit an inquiry and track every stage from discovery to launch in your dedicated Client Portal.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link href="/quote" className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-blue-700 shadow hover:bg-blue-50">
              Request a Quote
            </Link>
            <Link href="/how-we-work" className="rounded-xl border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
              How We Work
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
