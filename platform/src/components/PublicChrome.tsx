"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, MessageCircle, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export interface PublicSettings {
  companyName: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
}

export function PublicHeader({ companyName }: { companyName: string }) {
  const [open, setOpen] = useState(false);
  const { dark, toggle } = useTheme();

  const links = [
    { href: "/", label: "Home" },
    { href: "/services", label: "Services" },
    { href: "/projects", label: "Projects" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/faq", label: "FAQ" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="text-xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
          {companyName}
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link
            href="/signin"
            className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Sign in
          </Link>
          <Link
            href="/quote"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Get a Quote
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg border border-slate-200 p-2 md:hidden dark:border-slate-700"
          onClick={() => setOpen((p) => !p)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-sm font-medium">
                {l.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2">
              <Link href="/signin" onClick={() => setOpen(false)} className="flex-1 rounded-lg border px-3 py-2 text-center text-sm font-medium">
                Sign in
              </Link>
              <Link href="/quote" onClick={() => setOpen(false)} className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white">
                Get a Quote
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter({ settings }: { settings: PublicSettings }) {
  const [cookieDismissed, setCookieDismissed] = useState(true);

  useEffect(() => {
    setCookieDismissed(localStorage.getItem("apexforge-cookie-ok") === "1");
  }, []);

  const acceptCookies = () => {
    localStorage.setItem("apexforge-cookie-ok", "1");
    setCookieDismissed(true);
  };

  return (
    <>
      <footer className="border-t border-slate-200 bg-slate-900 text-slate-300 dark:border-slate-800">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div>
            <div className="text-lg font-bold text-white">{settings.companyName}</div>
            <p className="mt-2 text-sm text-slate-400">
              Custom software, web, mobile, UI/UX, and AI automation built with measurable engineering standards.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white">Company</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/how-we-work" className="hover:text-white">How We Work</Link></li>
              <li><Link href="/pricing" className="hover:text-white">Pricing & Models</Link></li>
              <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">Legal</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/legal/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/legal/terms" className="hover:text-white">Terms of Service</Link></li>
              <li><Link href="/legal/cookies" className="hover:text-white">Cookie Policy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">Contact</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>{settings.email}</li>
              {settings.phone && <li>{settings.phone}</li>}
              {settings.address && <li>{settings.address}</li>}
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
        </div>
      </footer>

      {settings.whatsapp && (
        <a
          href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700"
        >
          <MessageCircle size={22} />
        </a>
      )}

      {!cookieDismissed && (
        <div className="fixed bottom-4 left-4 right-20 z-40 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            We use essential cookies for secure authentication and session management.{" "}
            <Link href="/legal/cookies" className="underline">Learn more</Link>.
          </p>
          <button
            type="button"
            onClick={acceptCookies}
            className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Accept
          </button>
        </div>
      )}
    </>
  );
}
