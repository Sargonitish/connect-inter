# Reference Site Analysis — ServiceHub

- **Reference URL**: https://service-dashboard-alpha.vercel.app/
- **Access Method**: Live browser inspection via Antigravity browser agent (publicly accessible routes only; authentication was NOT bypassed and Quick Demo Login buttons were NOT clicked).
- **Screenshots**: Stored in `docs/reference/` named `<page>-<breakpoint>.png`.

---

## 1. Sitemap & Navigation Hierarchy

The reference site is a React + Vite SPA (`<title>servicedashboard</title>`, brand **ServiceHub**).

### Public Routes Observed
1. **`/` — Marketing Landing Page**
   - Sticky top navbar (`73px`): Brand (`ServiceHub` + 28px globe icon), `Home` (`/`), `Request a Quote` (`/request-quote`), `Login` (`/login` purple CTA pill).
   - Hero section: Status pill (`Accepting new projects` with pulsing green dot), H1 (`Professional Websites Built for Your Business`), subtitle, `Request a Quote →` primary button, `Client Login` outline button.
   - Stats strip: 4-column metric bar (`120+` Projects Completed, `85+` Happy Clients, `4.9` Average Rating, `5+` Years Experience).
   - Services grid (`What We Build`): 6 cards (`Business Websites`, `E-commerce Stores`, `Web Applications`, `Portfolio Sites`, `Educational Platforms`, `Landing Pages`).
   - Value proposition (`Why Choose ServiceHub?`): 6 checkmark bullets + right-hand gradient CTA card (`Start Your Project Today`).
   - Bottom CTA banner (`Ready to Build Something Great?`) + dark footer (`Quick Links`, `Contact Us`, copyright).

2. **`/request-quote` — 8-Step Quote Request Wizard**
   - Shares the sticky navbar and dark footer.
   - Centered `max-w-3xl` card with an 8-step numbered circle stepper + gradient progress bar:
     1. **Personal Details**: Full Name *, Email Address *, Phone Number *, Company Name (optional), Location *.
     2. **Website Requirements**: Website Type * (8 single-select cards), Main Purpose * (6 single-select cards), Pages Needed * (12 multi-select chips), Features Needed * (10 multi-select chips).
     3. **Design Preferences**: Preferred Colour Combination *, Preferred Design Style * (8 cards), Reference Website URL, Company Logo * (Yes/No).
     4. **Content Requirements**: 4 Yes/No cards (website content, images/photos, product details, content creation assistance).
     5. **Domain & Hosting**: 3 Yes/No cards (domain name, web hosting, setup help).
     6. **Additional Requirements**: 3 optional textareas (Special Functionality, Third-Party Integrations, Existing Website Redesign) + dashed file upload dropzone (`Reference Documents or Sample Designs`).
     7. **Project Planning**: Expected Completion Time * (5 radio cards) + Detailed Project Description * (6-row textarea with live character count).
     8. **Review & Submit**: 7 summary cards (`A`–`G`) with per-section `Edit` buttons + `Submit Enquiry` button.

3. **`/login` — Unified Authentication Page**
   - Full-viewport blue gradient (`#1e3a8a` -> `#1d4ed8`), no navbar/footer.
   - Centered `max-w-md` white card (`Welcome back` / `Sign in to your account`) above `ServiceHub` / `Company Management Dashboard` branding.
   - Email + Password inputs, `Sign In` button, error banner on invalid submit.
   - `Quick Demo Login` 3-column grid (`Admin`, `Employee`, `Client`) + visible demo credentials box (`admin@demo.com / admin123`, `employee@demo.com / emp123`, `client@demo.com / client123`).

### Authenticated Routes (Behind Login — Not Inspected)
- Client Portal, Employee Portal, and Admin Portal are behind `/login`. Per operating rules, we did not log in or bypass authentication. Screenshots or permission to use the demo credentials is requested in Open Questions.

---

## 2. Design Tokens Summary

Full CSS custom properties are extracted in [`docs/design-tokens.css`](./design-tokens.css).
- **Public Brand Accent**: Purple scale (`#faf5ff` to `#581c87`, primary `#9333ea` / `#7e22ce`).
- **Portal / Login Accent**: Primary Blue (`#eff6ff` to `#1e3a8a`, primary `#2563eb` / `#1d4ed8`).
- **Typography**: System UI sans-serif stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, ...`) — no external licensed webfont required.
- **Icons**: Lucide (`lucide-react`), inline SVGs with `stroke-width="2"`, `12px`–`28px` depending on context.
- **Shadows & Radii**: `rounded-lg` (`8px`) for inputs/chips, `rounded-xl` (`12px`) for buttons/summary cards, `rounded-2xl` (`16px`) for cards, `rounded-3xl` (`24px`) for feature CTA card, `rounded-full` for pills/steppers.

---

## 3. Responsive Behaviour & Observed Reference Bugs

| Breakpoint | Landing (`/`) | Quote Wizard (`/request-quote`) | Login (`/login`) |
| --- | --- | --- | --- |
| **1440px** | Full navbar, 4-col stats, 3-col services, 2-col Why Choose, 3-col footer | 2-col inputs, 8-circle stepper | Centered `448px` card, 3-col demo grid |
| **1024px** | Same as 1440px | **Bug**: 8-circle stepper labels overflow card horizontally | Centered `448px` card |
| **768px** | Navbar visible, 4-col stats, 2-col services, 1-col Why Choose, 3-col footer | 2-col inputs, 8-circle stepper (no labels, fits cleanly) | Centered `448px` card |
| **375px** | **Bug**: Navbar hides links (`hidden md:flex`) with no hamburger menu; 2x2 stats, 1-col services & footer | 1-col inputs, compact `"Step X of 8"` header + progress bar | `448px` card with `16px` gutter, 3-col demo grid fits |

---

## 4. Assets & Fonts

- **Fonts**: Native system font stack (`--font-sans`). Zero licensing issues.
- **Icons**: `lucide-react` (MIT license) — exact match to reference.
- **Illustrations / Photos**: None used on public pages; all visuals are CSS gradients + Lucide icon containers.
