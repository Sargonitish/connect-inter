import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Skeleton } from "../components";

export function ProtectedRoute({ loginPath = "/login" }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: "3rem", maxWidth: "480px", margin: "0 auto" }}>
        <Skeleton height="2.5rem" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={loginPath} replace />;
  }

  return <Outlet />;
}

export function RoleRoute({ allowedRoles = [] }) {
  const { user } = useAuth();
  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }
  return <Outlet />;
}
