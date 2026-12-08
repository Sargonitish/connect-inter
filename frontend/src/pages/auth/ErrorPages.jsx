import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button, Card } from "../../components";

function ErrorShell({ code, title, message }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
      }}
    >
      <Card style={{ maxWidth: "420px", textAlign: "center" }}>
        <div
          className="empty-state__icon"
          style={{ background: "var(--color-red-50)", color: "var(--color-red-600)" }}
        >
          <ShieldAlert size={24} />
        </div>
        <h1 style={{ fontSize: "var(--text-3xl)", fontWeight: 700 }}>{code}</h1>
        <h2 style={{ fontSize: "var(--text-lg)", margin: "0.5rem 0" }}>{title}</h2>
        <p
          style={{
            fontSize: "var(--text-sm)",
            color: "var(--color-gray-500)",
            marginBottom: "1.5rem",
          }}
        >
          {message}
        </p>
        <Link to="/">
          <Button variant="primary-purple">Back to Home</Button>
        </Link>
      </Card>
    </div>
  );
}

export function UnauthorizedPage() {
  return (
    <ErrorShell
      code="401"
      title="Authentication Required"
      message="Please sign in to access this page."
    />
  );
}

export function ForbiddenPage() {
  return (
    <ErrorShell
      code="403"
      title="Access Denied"
      message="You do not have permission to view this portal or resource."
    />
  );
}

export function NotFoundPage() {
  return (
    <ErrorShell
      code="404"
      title="Page Not Found"
      message="The page you are looking for does not exist."
    />
  );
}
