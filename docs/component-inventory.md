# Component Inventory — ServiceHub

## 1. Observed Public Components

| Component | Variants | States | Tokens / Notes |
| --- | --- | --- | --- |
| **Navbar** | Public sticky header (`73px`) | Default, sticky, link hover, active route | White bg, `1px solid #f3f4f6`, `shadow-sm`, `z-50`, mobile drawer fix planned at `<768px` |
| **Button** | `primary-purple`, `primary-blue`, `white-solid`, `outline-ghost`, `secondary-gray`, `demo-role` | Default, hover, focus-ring, active, disabled, loading | `12px`/`8px` radius, `150ms` cubic-bezier transition |
| **Input / Textarea** | Text, email, tel, password, URL, multiline textarea | Default, focus (`ring-2`), error (`red-500` + helper text), disabled | Optional leading `16px`/`18px` Lucide icon |
| **SelectCard** | Single-select 2-col card, Full-width radio card (with subtitle) | Unselected, hover, selected (`border-purple-500 bg-purple-50`) | Used in Quote Steps 2, 3, 7 |
| **ToggleChip / YesNo** | Multi-select pill chip, `✓ Yes` / `✗ No` toggle pair | Unselected, hover, selected (`bg-purple-100 text-purple-700`) | Used in Quote Steps 2, 3, 4, 5 |
| **Stepper & ProgressBar** | 8-circle horizontal stepper (desktop/tablet), compact text header (mobile) | Completed (check icon), active (`ring-4 ring-purple-100`), upcoming | `h-1.5` gradient bar (`duration-500`) |
| **FileDropzone** | Dashed upload box | Default, drag-over, file-listed, error | Used in Quote Step 6 |
| **Card** | Service feature card (`rounded-2xl`), Summary card (`bg-gray-50 rounded-xl`), Gradient CTA card (`rounded-3xl`), Auth card (`shadow-2xl`) | Default, hover (`shadow-md`, `border-purple-100`) | Consistent `16px`–`32px` padding |
| **AlertBanner** | Error (`red-50`), Confirmation callout | Visible, dismissed | Used on `/login` & Quote Step 8 |
| **Footer** | 3-column dark footer (`#111827`) | Default | Brand blurb, Quick Links, Contact Us, copyright |

---

## 2. Authenticated Portal Components (Required by Architecture, Pending Authenticated Inspection)

- **Layouts**: `ClientLayout`, `CompanyLayout` (Sidebar `260px` collapsible on `<1024px` + Topbar + main content area)
- **Data Display**: `StatCard`, `DataTable` (sortable, filterable, paginated), `Badge` (status/priority/role), `Timeline` (request status history), `ChartWrapper` (Recharts if used on company dashboard)
- **Feedback & Overlays**: `Modal`, `Dropdown`, `Toast`, `Skeleton` / `Spinner`, `EmptyState`, `Pagination`, `Select`
