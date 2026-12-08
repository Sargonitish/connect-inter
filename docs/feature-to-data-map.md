# Feature-to-Data Map — ServiceHub

| UI Feature / Page | User Action / Display | Data Entities Involved | API Endpoint (Proposed) |
| --- | --- | --- | --- |
| **Landing Stats Strip** | Display live/configured counts (projects, clients, rating, experience) | `ServiceRequests`, `Clients` | `GET /api/public/stats` |
| **What We Build Grid** | Display active service offerings | `Services` | `GET /api/public/services` |
| **8-Step Quote Wizard (`/request-quote`)** | Submit new website enquiry + optional reference files | `QuoteEnquiries` (or `ServiceRequests` + `Attachments`) | `POST /api/public/quotes` |
| **Login (`/login`, Client & Company)** | Authenticate user, issue httpOnly JWT cookies | `Users`, `AuditLog` | `POST /api/auth/client/login`, `POST /api/auth/company/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Client Dashboard** | Active requests count, recent status updates, notifications | `ServiceRequests`, `Notifications` | `GET /api/dashboard/client` |
| **Client My Services** | Browse company services & initiate request | `Services` | `GET /api/services` |
| **Client My Requests** | List, filter, create, view detail + status history timeline | `ServiceRequests`, `RequestStatusHistory`, `RequestComments` | `GET /api/requests`, `POST /api/requests`, `GET /api/requests/:id` |
| **Company Dashboard** | Live KPIs, status breakdown, recent requests | `ServiceRequests`, `Clients`, `Services` | `GET /api/dashboard/company` |
| **Company Clients** | List clients, view client detail & request history, create client | `Clients`, `Users`, `UserProfiles` | `GET /api/clients`, `POST /api/clients`, `GET /api/clients/:id` |
| **Company Requests** | Filterable list, assign staff, update status + note | `ServiceRequests`, `RequestStatusHistory`, `CompanyStaff`, `Notifications` | `GET /api/requests`, `PATCH /api/requests/:id/status`, `PATCH /api/requests/:id/assign` |
| **Company Services** | Create, edit, toggle active services | `Services` | `GET /api/services`, `POST /api/services`, `PATCH /api/services/:id` |
| **Notifications (Both Portals)** | View unread/all notifications, mark read | `Notifications` | `GET /api/notifications`, `PATCH /api/notifications/:id/read` |
| **Profile / Account** | View & update permitted profile/company fields | `Users`, `UserProfiles`, `Companies` | `GET /api/profile`, `PATCH /api/profile` |
