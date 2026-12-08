import { useState } from "react";
import {
  Bell,
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Users,
  BarChart3,
  X,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";

const CLIENT_NAV = [
  { to: "/client/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/client/services", label: "Services", icon: Briefcase },
  { to: "/client/requests", label: "My Requests", icon: ClipboardList },
  { to: "/client/notifications", label: "Notifications", icon: Bell },
  { to: "/client/profile", label: "Profile", icon: User },
];

const COMPANY_NAV = [
  { to: "/company/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/company/requests", label: "Service Requests", icon: ClipboardList },
  { to: "/company/clients", label: "Clients", icon: Users },
  { to: "/company/services", label: "Services", icon: Briefcase },
  { to: "/company/quotes", label: "Quote Enquiries", icon: FileText },
  { to: "/company/reports", label: "Reports", icon: BarChart3 },
  { to: "/company/notifications", label: "Notifications", icon: Bell },
  { to: "/company/account", label: "Company Account", icon: Building2 },
];

function PortalShell({ portalTitle, navItems }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="portal-shell">
      <aside className={`portal-sidebar ${sidebarOpen ? "portal-sidebar--open" : ""}`}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div className="brand-link" style={{ fontSize: "var(--text-xl)" }}>
            <Globe size={24} color="var(--color-primary-600)" />
            <span>ServiceHub</span>
          </div>
          <button
            type="button"
            className="portal-topbar__menu-btn"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div
          style={{
            fontSize: "var(--text-xs)",
            color: "var(--color-gray-500)",
            marginTop: "0.25rem",
          }}
        >
          {portalTitle}
        </div>

        <nav className="portal-sidebar__nav" aria-label={portalTitle}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `portal-sidebar__link ${isActive ? "portal-sidebar__link--active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <Button variant="secondary" fullWidth onClick={handleLogout}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </Button>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button
              type="button"
              className="portal-topbar__menu-btn"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <span style={{ fontWeight: 600, color: "var(--color-gray-800)" }}>{portalTitle}</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              fontSize: "var(--text-sm)",
            }}
          >
            <span style={{ color: "var(--color-gray-700)", fontWeight: 500 }}>
              {user?.profile?.full_name || user?.email}
            </span>
          </div>
        </header>

        <main className="portal-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function ClientLayout() {
  return <PortalShell portalTitle="Client Portal" navItems={CLIENT_NAV} />;
}

export function CompanyLayout() {
  return <PortalShell portalTitle="Company Portal" navItems={COMPANY_NAV} />;
}
