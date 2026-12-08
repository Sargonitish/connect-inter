import { Outlet } from "react-router-dom";

export default function AuthLayout({ subtitle = "Company Management Dashboard" }) {
  return (
    <div className="auth-shell">
      <div className="auth-shell__brand">
        <h1>ServiceHub</h1>
        <p>{subtitle}</p>
      </div>
      <div className="auth-card">
        <Outlet />
      </div>
    </div>
  );
}
