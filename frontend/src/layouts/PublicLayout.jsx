import { useState } from "react";
import { Globe, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="public-nav">
        <div className="public-nav__inner">
          <Link to="/" className="brand-link" onClick={() => setMobileOpen(false)}>
            <Globe size={28} color="var(--color-purple-600)" />
            <span>ServiceHub</span>
          </Link>

          <nav className="public-nav__links" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `public-nav__link ${isActive ? "public-nav__link--active" : ""}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/request-quote"
              className={({ isActive }) =>
                `public-nav__link ${isActive ? "public-nav__link--active" : ""}`
              }
            >
              Request a Quote
            </NavLink>
            <Link
              to="/login"
              className="btn btn--primary-purple btn--sm"
              style={{
                borderRadius: "9999px",
                padding: "0.5rem 1.25rem",
                fontSize: "var(--text-sm)",
              }}
            >
              Login
            </Link>
          </nav>

          <button
            type="button"
            className="public-nav__toggle"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <nav
          className={`public-nav__mobile ${mobileOpen ? "public-nav__mobile--open" : ""}`}
          aria-label="Mobile navigation"
        >
          <Link to="/" className="public-nav__link" onClick={() => setMobileOpen(false)}>
            Home
          </Link>
          <Link
            to="/request-quote"
            className="public-nav__link"
            onClick={() => setMobileOpen(false)}
          >
            Request a Quote
          </Link>
          <Link
            to="/login"
            className="btn btn--primary-purple"
            onClick={() => setMobileOpen(false)}
          >
            Login
          </Link>
        </nav>
      </header>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="public-footer__grid">
          <div>
            <div
              className="brand-link"
              style={{ color: "var(--color-white)", marginBottom: "0.75rem" }}
            >
              <Globe size={22} color="var(--color-purple-400)" />
              <span style={{ fontSize: "var(--text-lg)" }}>ServiceHub</span>
            </div>
            <p
              style={{
                fontSize: "var(--text-sm)",
                color: "var(--color-gray-400)",
                lineHeight: 1.6,
              }}
            >
              Building modern, high-converting websites and custom web applications for growing
              businesses.
            </p>
          </div>

          <div>
            <h4 style={{ color: "var(--color-white)", fontWeight: 600, marginBottom: "0.75rem" }}>
              Quick Links
            </h4>
            <ul
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                fontSize: "var(--text-sm)",
              }}
            >
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/request-quote">Request a Quote</Link>
              </li>
              <li>
                <Link to="/client/login">Client Login</Link>
              </li>
              <li>
                <Link to="/company/login">Company Login</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: "var(--color-white)", fontWeight: 600, marginBottom: "0.75rem" }}>
              Contact Us
            </h4>
            <ul
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                fontSize: "var(--text-sm)",
              }}
            >
              <li style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Mail size={15} color="var(--color-gray-500)" />
                <span>info@servicehub.com</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Phone size={15} color="var(--color-gray-500)" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <MapPin size={15} color="var(--color-gray-500)" />
                <span>123 Business St, City</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="public-footer__bottom">
          © {new Date().getFullYear()} ServiceHub. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
