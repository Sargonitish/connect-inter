# ApexForge Digital — Full-Stack Service-Business Platform

Production-ready Next.js (App Router, TypeScript, Tailwind CSS) + PostgreSQL (Prisma) + Auth.js v5 platform with four integrated parts:
1. **Public Marketing Website (`/`)** — Database-driven CMS, Services, Projects/Case Studies, FAQ (`FAQPage` JSON-LD), Blog, Contact/Quote Inquiry Form, Dark Mode, WhatsApp FAB, Cookie Banner, Sitemap & Robots.
2. **Client Portal (`/portal`)** — Google OAuth / client session, Inquiries & Quotes, Project stage & progress, Client-visible updates, Private signed-URL files, Support tickets, Feedback/Testimonials, DPDP/GDPR data deletion request.
3. **Employee Portal (`/employee`)** — Assigned projects, Kanban task board (`TODO` -> `DONE`), Progress updates with manager client-visibility approval request.
4. **Super Admin & Manager Panel (`/admin`)** — Executive KPIs, Leads pipeline & Convert-to-Project, Project & Team Assignment, Team workload & invitations, Website CMS, Finance/Invoices, Support Tickets, Reports + CSV export, and Audit Log.

---

## Local Setup

```bash
cd platform
cp .env.example .env   # Fill DATABASE_URL, AUTH_SECRET, FILE_SIGNING_SECRET
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev            # http://localhost:3000
```

### Seeded Accounts (Dev Only)
| Role | Email | Password |
| --- | --- | --- |
| `SUPER_ADMIN` | `superadmin@apexforgedigital.com` | `Admin123!` |
| `MANAGER` | `manager@apexforgedigital.com` | `Staff123!` |
| `EMPLOYEE` | `employee@apexforgedigital.com` | `Staff123!` |
| `CLIENT` | `client@example.com` | `Client123!` |

---

## Google Cloud OAuth Setup Guide (Clients)
1. Go to **Google Cloud Console -> APIs & Services -> Credentials**.
2. Configure the **OAuth Consent Screen** (External, scopes: `openid`, `email`, `profile`).
3. Create an **OAuth 2.0 Client ID** (Web application):
   - Authorized JavaScript origins: `http://localhost:3000`, `https://your-domain.com`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`, `https://your-domain.com/api/auth/callback/google`
4. Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` in `.env` (and Vercel env vars).

---

## Admin Guide
- **Adding Employees/Managers**: Sign in as `SUPER_ADMIN` -> `/admin/team` -> fill Name, Work Email, Initial Password, Role (`EMPLOYEE` or `MANAGER`) -> **Create Staff Account**.
- **Converting Leads & Assigning Projects**: `/admin/leads` -> **Send Quote** or **Convert to Project** -> `/admin/projects` -> click staff pills to assign/unassign (sends email + in-app notification).
- **Editing Website Content**: `/admin/content` -> update `SiteSettings`, branding, contact details, or approve client feedback for public testimonial display.

---

## Production Deployment (Vercel + Neon PostgreSQL)
1. Deploy `platform/` on **Vercel** (set Root Directory to `platform`).
2. Add production env vars: `DATABASE_URL` (Neon Postgres with `?schema=platform&sslmode=require`), `AUTH_SECRET`, `AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `FILE_SIGNING_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `RESEND_API_KEY`.
3. Run `npx prisma db push` (or `prisma migrate deploy`) against production Neon DB.

### Pre-Launch Checklist
- [ ] `AUTH_SECRET` and `FILE_SIGNING_SECRET` rotated to 32+ byte random secrets
- [ ] Seeded demo passwords changed / disabled in production
- [ ] Google OAuth redirect URIs updated to production HTTPS domain
- [ ] `/portal`, `/employee`, `/admin` verified returning `X-Robots-Tag: noindex, nofollow`
- [ ] `npm run typecheck`, `npm run lint`, and `npm run build` passing
