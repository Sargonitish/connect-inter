# Technical Decisions — ServiceHub

## DEC-001: Plain CSS3 + Design Tokens over Tailwind CSS
- **Decision**: Implement all styling using plain CSS3 with centralized CSS custom properties in `styles/tokens.css` (extracted from `docs/design-tokens.css`), without Tailwind CSS or UI component libraries.
- **Reason**: Required by the project's fixed technology stack (Section 1). Token values match the reference site's Tailwind v4 palette, typography, spacing, radii, and shadows 1:1.

## DEC-002: System Font Stack & Lucide Icons
- **Decision**: Use the native system UI sans-serif stack (`--font-sans`) and `lucide-react` for all iconography.
- **Reason**: Browser inspection confirmed the reference site uses the native system font stack and Lucide inline SVGs (`stroke-width="2"`).

## DEC-003: Preserving Reference Fidelity While Fixing Observed Responsive Bugs
- **Decision**: Fix the two responsive bugs observed in the reference site (missing mobile `<nav>` drawer at `< 768px` and horizontal stepper overflow at `>= 1024px` on `/request-quote`) while keeping desktop/tablet/mobile visual design identical.
- **Reason**: Satisfies the responsive quality gate across 1440 / 1024 / 768 / 375 px without altering the reference aesthetic.

## DEC-004: JWT Storage in httpOnly Cookies with CSRF Double-Submit
- **Decision**: Store JWT access and refresh tokens in `httpOnly`, `SameSite` cookies (`Secure` in production) with `Flask-JWT-Extended` CSRF cookie protection and a `token_blocklist` table for logout revocation.
- **Reason**: Prevents XSS token exfiltration compared to `localStorage` while satisfying Section 6 security requirements.

## DEC-005: Separate Portal Login Endpoints & Pages
- **Decision**: Expose `/client/login` -> `POST /api/auth/client/login` and `/company/login` -> `POST /api/auth/company/login` (plus a portal-selector `/login` route) rather than a single shared login endpoint.
- **Reason**: Enforces Section 6's strict portal isolation rule (Client accounts cannot authenticate into the Company portal and vice versa) while matching the reference's blue gradient card styling.

## DEC-006: Dedicated `quote_enquiries` Table for the 8-Step Public Wizard
- **Decision**: Model the 8-step `/request-quote` wizard in a dedicated `quote_enquiries` table with an optional `converted_request_id` foreign key to `service_requests`.
- **Reason**: Public quote submissions do not yet belong to an authenticated `Client` account; storing them separately allows company managers to review and convert leads into tracked `ServiceRequests`.
