# Visual & Responsive Diff Report — ServiceHub

Compared rebuilt screenshots (`docs/visual-actual/`) against Phase 1 reference screenshots (`docs/reference/`) across **1440px**, **1024px**, **768px**, and **375px** viewports using Playwright (`frontend/e2e/app.spec.js`).

---

## 1. Breakpoint Verification Summary

| Page | 1440px | 1024px | 768px | 375px |
| --- | --- | --- | --- | --- |
| **Landing (`/`)** | Pass (0 overflow) | Pass (0 overflow) | Pass (0 overflow) | Pass (0 overflow) |
| **Client Login (`/client/login`)** | Pass (0 overflow) | Pass (0 overflow) | Pass (0 overflow) | Pass (0 overflow) |
| **Client Dashboard (`/client/dashboard`)** | Pass (0 overflow) | — | — | — |
| **Company Dashboard (`/company/dashboard`)** | Pass (0 overflow) | — | — | — |

---

## 2. Documented Deviations from Reference

1. **Mobile Navbar Menu (`< 768px`)**:
   - *Reference*: Hides navigation links with `hidden md:flex` and provides no mobile toggle button.
   - *Rebuild*: Added an accessible hamburger toggle (`aria-expanded`) and collapsible mobile drawer in `PublicLayout.jsx` so mobile users at `375px` can reach `Home`, `Request a Quote`, and `Login`.
2. **Quote Wizard Stepper (`>= 1024px`)**:
   - *Reference*: 8-circle stepper labels overflowed the `max-w-3xl` card horizontally.
   - *Rebuild*: Added `min-width: 0` + `text-overflow: ellipsis` on `.stepper-node` / `.stepper-label`, eliminating horizontal scrollbars.
3. **Separate Portal Login Routes (`/client/login` & `/company/login`)**:
   - *Reference*: Single `/login` page with Admin/Employee/Client quick demo buttons.
   - *Rebuild*: Preserved the exact blue-gradient card (`#1e3a8a` -> `#1d4ed8`), white card radius/shadow, and icon-prefixed inputs while separating Client and Company authentication endpoints (`/api/auth/client/login` and `/api/auth/company/login`) per Section 6 security rules.
4. **Authenticated Portals**:
   - *Reference*: Behind login (not inspected in Phase 1).
   - *Rebuild*: Implemented using the extracted design tokens (`tokens.css`) and `260px` collapsible sidebar + `73px` topbar architecture.
