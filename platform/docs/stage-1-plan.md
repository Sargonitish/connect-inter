# Stage 1: Architecture Plan, Sitemap, Roles & Database Schema

## 1. Confirmed Defaults & Scope
- **Workspace Location**: `platform/` (preserving the existing React + Flask project in the root).
- **Stack**: Next.js (App Router) + React + TypeScript + Tailwind CSS, Next.js Route Handlers, PostgreSQL (Neon) via Prisma ORM, Auth.js (NextAuth v5), private signed-URL storage adapter (S3/Supabase Storage compatible + local dev fallback), and Resend/SMTP email adapter.
- **Company Defaults** *(all editable in Super Admin -> Site Settings)*:
  - **Company**: ApexForge Digital
  - **Tagline**: *Engineering Digital Products That Scale*
  - **Value Proposition**: *We partner with ambitious businesses to design, build, and automate custom web, mobile, and AI-powered software.*
  - **Core Services**: Web Development, App Development, UI/UX Design, Software Development, AI and Automation.
  - **Optional Modules**: Finance (Quotes & Invoices), Dark Mode, and Employee Leave Requests **enabled**.
  - **Zero Invented Data**: No fake testimonials, statistics, clients, or portfolio projects will be fabricated; those sections render dynamically from the database once added/approved via Super Admin.

---

## 2. Sitemap

### Part A — Public Marketing Website (SEO Indexed)
- `/` — Home (Hero, Trust Strip, Services Summary, Featured Projects, How We Work, Testimonials, Why Choose Us, Final CTA)
- `/services` & `/services/[slug]` — Services overview + individual service pages (Problem, Approach, Deliverables, Technologies, Related Project, FAQ, CTA)
- `/projects` & `/projects/[slug]` — Filterable portfolio + case studies (Problem, Solution, Result)
- `/how-we-work` — Delivery process
- `/pricing` — Engagement models & pricing tiers
- `/about` — Story, mission, vision, goals, team, certifications
- `/testimonials` — Permitted client reviews only
- `/blog` & `/blog/[slug]` — Articles
- `/faq` — FAQ with `FAQPage` JSON-LD schema
- `/contact` & `/quote` — Contact & Lead Inquiry form (validation, spam protection, confirmation email, instant Lead creation + Super Admin notification)
- `/legal/privacy`, `/legal/terms`, `/legal/cookies` — DPDP Act 2023 & GDPR-aligned drafts
- `/signin` — Portal sign-in (Google OAuth for Clients; invited Email/Password + 2FA or Google Workspace for Staff/Managers/Super Admin)
- `/sitemap.xml`, `/robots.txt`, custom `404`

### Part B — Client Portal (`/portal/*`, `noindex`)
- `/portal` — Dashboard (welcome, active projects, latest client-visible updates, pending actions, upcoming milestones)
- `/portal/inquiries` — My inquiries & quotes (`Received`, `In review`, `Quote sent`, `Accepted`, `Declined`) + message thread
- `/portal/projects` & `/portal/projects/[id]` — Stage (`Discovery` -> `Support`), progress bar, milestones, PM name, client-visible updates, comments
- `/portal/files` — Private proposals, contracts, deliverables, invoices (signed URLs) + upload requirements
- `/portal/tickets` — Maintenance & change support tickets
- `/portal/invoices` — Invoices & payment status
- `/portal/feedback` — Rate completed project & opt-in testimonial publishing
- `/portal/profile` — Contact info, notification preferences, account/data deletion request

### Part C — Employee Portal (`/employee/*`, `noindex`)
- `/employee` — My dashboard (assigned projects, tasks due today/overdue, notifications)
- `/employee/projects/[id]` — Assigned project brief, requirements, client-approved docs, milestones, team
- `/employee/tasks` — Kanban board (`To do`, `In progress`, `In review`, `Done`), priority, due date, comments, attachments
- `/employee/timesheet` — Time logging per task & weekly timesheet
- `/employee/updates` — Progress updates with *"Send for manager approval to show client"* option
- `/employee/deliverables` — Upload deliverable files
- `/employee/profile` — Skills, availability, contact, leave requests

### Part D — Super Admin & Manager Panel (`/admin/*`, `noindex`)
- `/admin` — Dashboard (new leads, active projects, overdue tasks, team workload, revenue summary)
- `/admin/leads` — Inquiries, lead pipeline, convert lead -> Client & Project, send quotes
- `/admin/clients` — Full client profiles, notes, history
- `/admin/projects` & `/admin/projects/[id]` — CRUD, stages, milestones, files, internal notes, per-update `visibleToClient` toggle, **Team Assignment** (PM + team members, allocation, workload balance, email + in-app notifications)
- `/admin/team` — Invite/create/deactivate employees & managers, roles, skills, department, availability, workload
- `/admin/content` — CMS for Services, Portfolio Projects, Testimonials (approve from client feedback), Team Profiles, FAQ, Blog, Pricing, Site Settings & SEO Meta
- `/admin/finance` — Quotes, invoices, payment tracking
- `/admin/tickets` — Support ticket triage & resolution
- `/admin/reports` — Leads by source/service, conversion rate, on-time delivery, team utilization, revenue, **CSV export**
- `/admin/settings` — Roles & permissions, email templates, notification rules, **Audit Log**, backup/export

---

## 3. Role & Access Control Matrix

| Capability | `PUBLIC` | `CLIENT` | `EMPLOYEE` | `MANAGER` | `SUPER_ADMIN` |
| --- | --- | --- | --- | --- | --- |
| Public Website & Inquiry Form | Yes | Yes | Yes | Yes | Yes |
| Own Inquiries, Quotes, Projects (client-visible), Files, Tickets, Invoices | No | Own only | No | Assigned scope | All |
| Assigned Projects, Kanban Tasks, Time Logs, Deliverables, Leave | No | No | Assigned only | Assigned scope | All |
| Approve Progress Updates for Client Visibility | No | No | No | Assigned scope | All |
| Assign Team Members / Review Leads | No | No | No | Assigned scope | All |
| Manage Team, System Settings, Roles, CMS, Finance, Audit Logs | No | No | No | No | All |

All checks are enforced server-side via Next.js middleware, route-handler RBAC guards, and Prisma query-level `where` scoping, with every sensitive mutation recorded in `AuditLog`.

---

## 4. Database Schema

Full Prisma schema is defined in [`platform/prisma/schema.prisma`](../prisma/schema.prisma).
