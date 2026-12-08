# Phase 2: Architecture & Schema Design — ServiceHub

> **Stated Assumptions (following Phase 1 approval)**:
> 1. **Authenticated Portals**: Since we did not log into the reference site, authenticated Client and Company portal screens are architected to satisfy Sections 4, 5, 6, and 9 of the Master Prompt.
> 2. **Separate Portal Logins**: `/client/login` and `/company/login` (plus a portal-switcher `/login` entry) enforce strict role separation via `/api/auth/client/login` and `/api/auth/company/login`, matching Section 6 while preserving the reference's blue gradient card design.
> 3. **Quote Wizard Persistence**: `/request-quote` submissions persist to `quote_enquiries` and can be reviewed/converted to `service_requests` in the Company Portal.
> 4. **Responsive Bug Fixes**: We will fix the `< 768px` mobile navbar menu and `>= 1024px` quote stepper overflow observed on the reference site.

---

## 1. Final Folder Structure

```text
inter/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/        # Button, Input, Select, Card, Table, Modal, Badge, Sidebar, Topbar, Toast, Skeleton, EmptyState, Pagination, StatCard, Stepper, Footer
│   │   ├── layouts/           # PublicLayout, AuthLayout, ClientLayout, CompanyLayout
│   │   ├── pages/
│   │   │   ├── public/        # LandingPage, RequestQuotePage
│   │   │   ├── auth/          # ClientLoginPage, CompanyLoginPage, PortalSelectLoginPage
│   │   │   ├── client/        # ClientDashboard, ClientServices, ClientRequests, ClientRequestDetail, ClientNotifications, ClientProfile
│   │   │   └── company/       # CompanyDashboard, CompanyClients, CompanyClientDetail, CompanyRequests, CompanyRequestDetail, CompanyServices, CompanyQuotes, CompanyReports, CompanyNotifications, CompanyAccount
│   │   ├── routes/            # AppRouter, ProtectedRoute, RoleRoute
│   │   ├── services/          # apiClient (Axios + 401 refresh), authApi, publicApi, requestsApi, servicesApi, clientsApi, notificationsApi, dashboardApi
│   │   ├── context/           # AuthContext, ToastContext
│   │   ├── hooks/             # useAuth, useToast, usePagination
│   │   ├── styles/            # tokens.css, base.css, components.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── __init__.py        # create_app() factory
│   │   ├── extensions.py      # db, migrate, jwt, cors, limiter, ma
│   │   ├── models/            # user, company, client, service, quote_enquiry, service_request, status_history, notification, token_blocklist, audit_log
│   │   ├── api/               # auth, public, clients, companies, services, requests, quotes, notifications, dashboard
│   │   ├── services/          # Business logic only (no Flask request objects)
│   │   ├── schemas/           # Marshmallow validation & serialization
│   │   ├── middleware/        # auth/RBAC decorators, error handlers, security headers
│   │   └── utils/             # pagination, passwords, validators
│   ├── config/                # Dev, Test, Prod configs
│   ├── migrations/            # Alembic migrations
│   ├── seeds/                 # Idempotent demo seed script
│   ├── tests/                 # pytest unit & integration tests
│   ├── requirements.txt
│   └── run.py
├── docs/
│   ├── reference/             # 21 Phase 1 screenshots
│   ├── architecture.md        # This document
│   ├── component-inventory.md
│   ├── design-tokens.css
│   ├── feature-to-data-map.md
│   └── reference-analysis.md
├── docker-compose.yml
├── .env.example
├── README.md
├── PROGRESS.md
├── DECISIONS.md
└── .gitignore
```

**Layering Rule**: `api/` routes handle HTTP parsing, Marshmallow schema invocation, and HTTP responses only; `services/` hold all business rules, DB transactions, and authorization checks; `models/` define persistence only.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| USER_PROFILES : has
    USERS ||--o| CLIENTS : "is a"
    USERS ||--o| COMPANY_STAFF : "works as"
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ AUDIT_LOGS : triggers
    USERS ||--o{ TOKEN_BLOCKLIST : revokes
    USERS ||--o{ REQUEST_STATUS_HISTORY : changes

    COMPANIES ||--o{ COMPANY_STAFF : employs
    COMPANIES ||--o{ CLIENTS : serves
    COMPANIES ||--o{ SERVICES : offers

    CLIENTS ||--o{ SERVICE_REQUESTS : submits
    SERVICES ||--o{ SERVICE_REQUESTS : categorizes
    COMPANY_STAFF ||--o{ SERVICE_REQUESTS : "assigned to"
    SERVICE_REQUESTS ||--o{ REQUEST_STATUS_HISTORY : tracks
    QUOTE_ENQUIRIES ||--o| SERVICE_REQUESTS : "converts to"
```

---

## 3. Data Model Specification

All tables include `id` (Integer PK), `created_at` (DateTime UTC), and `updated_at` (DateTime UTC) where mutable. Soft-delete (`deleted_at`) is included on `users`, `clients`, `companies`, `services`, and `service_requests`.

| Table | Key Columns | Constraints & Indexes |
| --- | --- | --- |
| `users` | `email`, `password_hash`, `role` (`client` \| `company_staff` \| `company_manager` \| `super_admin`), `is_active`, `last_login_at`, `failed_login_attempts`, `locked_until`, `deleted_at` | Unique index on `email`; index on `role` |
| `user_profiles` | `user_id` (FK), `full_name`, `phone`, `location`, `avatar_url` | Unique FK on `user_id` |
| `companies` | `name`, `slug`, `email`, `phone`, `address`, `website`, `is_active`, `deleted_at` | Unique index on `slug` |
| `company_staff` | `user_id` (FK), `company_id` (FK), `staff_role` (`staff` \| `manager`), `job_title`, `is_active` | Unique FK on `user_id`; index on `company_id` |
| `clients` | `user_id` (FK), `company_id` (FK), `company_name`, `industry`, `notes`, `is_active`, `deleted_at` | Unique FK on `user_id`; index on `company_id` |
| `services` | `company_id` (FK), `name`, `slug`, `description`, `icon_name`, `base_price`, `estimated_timeline`, `is_active`, `deleted_at` | Unique index on `slug`; index on `(company_id, is_active)` |
| `quote_enquiries` | `reference_code`, `full_name`, `email`, `phone`, `company_name`, `location`, `website_type`, `main_purpose`, `pages_needed` (JSON), `features_needed` (JSON), `color_preference`, `design_style`, `reference_url`, `has_logo`, `has_content`, `has_images`, `has_product_details`, `needs_content_assistance`, `has_domain`, `has_hosting`, `needs_setup_help`, `special_functionality`, `integrations`, `redesign_notes`, `attachment_paths` (JSON), `expected_timeline`, `project_description`, `status` (`new` \| `reviewed` \| `converted` \| `archived`), `converted_request_id` (FK nullable) | Unique index on `reference_code`; indexes on `email`, `status` |
| `service_requests` | `request_number`, `client_id` (FK), `service_id` (FK), `assigned_staff_id` (FK nullable), `title`, `description`, `priority` (`low` \| `medium` \| `high` \| `urgent`), `status` (`pending` \| `in_progress` \| `in_review` \| `completed` \| `cancelled`), `due_date`, `deleted_at` | Unique index on `request_number`; indexes on `client_id`, `service_id`, `assigned_staff_id`, `status`, `priority`, `due_date` |
| `request_status_history` | `request_id` (FK), `changed_by_user_id` (FK), `from_status`, `to_status`, `note`, `created_at` | Index on `request_id` |
| `notifications` | `recipient_user_id` (FK), `type`, `title`, `message`, `link`, `is_read` | Index on `(recipient_user_id, is_read)` |
| `token_blocklist` | `jti`, `token_type` (`access` \| `refresh`), `user_id` (FK), `expires_at` | Unique index on `jti` |
| `audit_logs` | `user_id` (FK nullable), `action`, `resource_type`, `resource_id`, `ip_address`, `user_agent`, `details` (JSON), `created_at` | Indexes on `user_id`, `action` |

---

## 4. Role & Permission Matrix

| Capability / Resource | `client` | `company_staff` | `company_manager` | `super_admin` |
| --- | --- | --- | --- | --- |
| Public Landing, Services, Quote Wizard | Yes | Yes | Yes | Yes |
| Login via `/api/auth/client/login` | Yes | **403** | **403** | **403** |
| Login via `/api/auth/company/login` | **403** | Yes | Yes | Yes |
| Own Profile (`GET`/`PATCH /api/profile`) | Yes | Yes | Yes | Yes |
| View Services (`GET /api/services`) | Active only | All company | All company | All |
| Manage Services (`POST`/`PATCH`/`DELETE`) | **403** | **403** | Yes | Yes |
| Create Service Request (`POST /api/requests`) | Own only | For company clients | For company clients | Yes |
| View Service Requests (`GET /api/requests`) | Own only | Company / assigned | All company | All |
| View Single Request (`GET /api/requests/:id`) | Own only (else 403/404) | Company scope | Company scope | All |
| Update Request Status (`PATCH /api/requests/:id/status`) | **403** | Assigned / company | All company | Yes |
| Assign Staff (`PATCH /api/requests/:id/assign`) | **403** | **403** | Yes | Yes |
| View/Create Clients (`GET`/`POST /api/clients`) | **403** | View company | View & create | All |
| View/Convert Quote Enquiries (`/api/quotes`) | **403** | View company | View & convert | All |
| Company Account & Reports (`/api/companies`, `/api/dashboard/company`) | **403** | Read reports | Full company | All |
| Own Notifications (`GET`/`PATCH /api/notifications`) | Own only | Own only | Own only | Own only |

---

## 5. API Specification Table

All errors use consistent JSON: `{"error": {"code": "<STRING_CODE>", "message": "<Human message>", "details": {...}}}`.
List endpoints support `?page=1&per_page=10&sort_by=...&sort_dir=asc|desc` plus resource-specific filters.

| Method & Path | Auth | Roles | Request Body / Query | Success Response | Error Codes |
| --- | --- | --- | --- | --- | --- |
| `GET /api/public/stats` | Public | Any | — | `200` `{projects_completed, happy_clients, avg_rating, years_experience}` | `500` |
| `GET /api/public/services` | Public | Any | — | `200` `{items: [...]}` | `500` |
| `POST /api/public/quotes` | Public | Any | 8-step quote JSON | `201` `{reference_code, id, status}` | `400`, `422`, `429` |
| `POST /api/auth/client/login` | Public | `client` only | `{email, password}` | `200` `{user}` + httpOnly cookies | `401`, `403`, `422`, `429` |
| `POST /api/auth/company/login` | Public | `company_*`, `super_admin` | `{email, password}` | `200` `{user}` + httpOnly cookies | `401`, `403`, `422`, `429` |
| `POST /api/auth/refresh` | Refresh Cookie + CSRF | Any authenticated | — | `200` `{refreshed: true}` + new access cookie | `401` |
| `POST /api/auth/logout` | Access + Refresh Cookie + CSRF | Any authenticated | — | `200` `{logged_out: true}` (blocklists tokens, clears cookies) | `401` |
| `GET /api/auth/me` | Access Cookie | Any authenticated | — | `200` `{user, profile, company/client}` | `401` |
| `GET /api/dashboard/client` | Access Cookie | `client` | — | `200` `{counts, recent_requests, unread_notifications}` | `401`, `403` |
| `GET /api/dashboard/company` | Access Cookie | `company_*`, `super_admin` | — | `200` `{kpis, by_status, by_priority, recent_requests}` | `401`, `403` |
| `GET /api/services` | Access Cookie | All authenticated | Pagination + `?is_active=` | `200` `{items, meta}` | `401` |
| `POST /api/services` | Access + CSRF | `company_manager`, `super_admin` | `{name, description, ...}` | `201` `{service}` | `401`, `403`, `422` |
| `PATCH /api/services/:id` | Access + CSRF | `company_manager`, `super_admin` | Partial service fields | `200` `{service}` | `401`, `403`, `404`, `422` |
| `GET /api/requests` | Access Cookie | All authenticated | Pagination + `?status=&priority=&search=` | `200` `{items, meta}` (scoped by role) | `401` |
| `POST /api/requests` | Access + CSRF | `client`, `company_*`, `super_admin` | `{service_id, title, description, priority, due_date}` | `201` `{request}` + initial status history | `401`, `403`, `422` |
| `GET /api/requests/:id` | Access Cookie | Owner or company staff+ | — | `200` `{request, history}` | `401`, `403`, `404` |
| `PATCH /api/requests/:id/status` | Access + CSRF | `company_staff`, `company_manager`, `super_admin` | `{status, note}` | `200` `{request}` + history + client notification | `401`, `403`, `404`, `422` |
| `PATCH /api/requests/:id/assign` | Access + CSRF | `company_manager`, `super_admin` | `{assigned_staff_id}` | `200` `{request}` + staff notification | `401`, `403`, `404`, `422` |
| `GET /api/clients` | Access Cookie | `company_*`, `super_admin` | Pagination + `?search=` | `200` `{items, meta}` | `401`, `403` |
| `POST /api/clients` | Access + CSRF | `company_manager`, `super_admin` | `{email, full_name, password, company_name, phone}` | `201` `{client}` | `401`, `403`, `409`, `422` |
| `GET /api/clients/:id` | Access Cookie | `company_*`, `super_admin` | — | `200` `{client, requests}` | `401`, `403`, `404` |
| `GET /api/quotes` | Access Cookie | `company_*`, `super_admin` | Pagination + `?status=` | `200` `{items, meta}` | `401`, `403` |
| `PATCH /api/quotes/:id` | Access + CSRF | `company_manager`, `super_admin` | `{status}` | `200` `{quote}` | `401`, `403`, `404`, `422` |
| `GET /api/companies/current` | Access Cookie | `company_*`, `super_admin` | — | `200` `{company, staff}` | `401`, `403` |
| `PATCH /api/companies/current` | Access + CSRF | `company_manager`, `super_admin` | `{name, email, phone, address, website}` | `200` `{company}` | `401`, `403`, `422` |
| `GET /api/notifications` | Access Cookie | All authenticated | Pagination + `?unread_only=` | `200` `{items, meta, unread_count}` | `401` |
| `PATCH /api/notifications/:id/read` | Access + CSRF | Recipient only | — | `200` `{notification}` | `401`, `403`, `404` |
| `GET /api/profile` / `PATCH /api/profile` | Access (+ CSRF on PATCH) | All authenticated | `{full_name, phone, location}` | `200` `{user, profile}` | `401`, `422` |

---

## 6. Authentication & Security Design

1. **JWT in httpOnly Cookies + CSRF Double-Submit**:
   - `access_token_cookie` (15 min TTL, `HttpOnly`, `SameSite=Lax` in dev / `None; Secure` in prod).
   - `refresh_token_cookie` (7 day TTL, `HttpOnly`, scoped to `/api/auth/refresh` and `/api/auth/logout`).
   - `Flask-JWT-Extended` `JWT_COOKIE_CSRF_PROTECT = True`: Axios reads `csrf_access_token` / `csrf_refresh_token` cookies and sends `X-CSRF-TOKEN` on mutating requests.
2. **Password Security**: `bcrypt` (cost factor 12); policy requires >= 8 chars, uppercase, lowercase, digit.
3. **Brute-Force & Rate Limiting**: `Flask-Limiter` on login (`5/minute` per IP) + account lockout (`5` consecutive failed attempts -> 15 min `locked_until`). Always return generic `"Invalid email or password"` on bad credentials.
4. **Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security` in prod.

---

## 7. Local Setup Plan

1. Copy `.env.example` to `.env` and set `SECRET_KEY`, `JWT_SECRET_KEY`, `DATABASE_URL` (SQLite `sqlite:///dev.db` for local dev or Postgres), and `CORS_ORIGINS=http://localhost:5173`.
2. Backend: `cd backend`, create venv, `pip install -r requirements.txt`, `flask db upgrade`, `python -m seeds.seed`, `python run.py` (port `5000`).
3. Frontend: `cd frontend`, `npm install`, `npm run dev` (port `5173`).
4. Optional Docker Compose: `docker compose up --build` starts Postgres, Flask backend, and Vite frontend.
