import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Lock, LogIn, Mail, User, Zap } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { extractApiError } from "../../services/apiClient";
import { AlertBanner, Button, Input } from "../../components";

function PortalLoginForm({ portal, title, subtitle, redirectTo, demoAccounts = [] }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submitCredentials = async (targetEmail, targetPassword) => {
    setError("");
    setLoading(true);
    try {
      await login(portal, targetEmail, targetPassword);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Invalid email or password.");
      return;
    }
    submitCredentials(email, password);
  };

  return (
    <div>
      <h2 style={{ fontSize: "var(--text-2xl)", fontWeight: 700, color: "var(--color-gray-800)" }}>
        {title}
      </h2>
      <p
        style={{
          fontSize: "var(--text-sm)",
          color: "var(--color-gray-500)",
          marginTop: "0.25rem",
          marginBottom: "1.5rem",
        }}
      >
        {subtitle}
      </p>

      {error && (
        <div style={{ marginBottom: "1rem" }}>
          <AlertBanner variant="error">{error}</AlertBanner>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
      >
        <Input
          label="Email Address"
          type="email"
          icon={<Mail size={18} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />
        <Input
          label="Password"
          type="password"
          icon={<Lock size={18} />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />
        <Button
          type="submit"
          variant="primary-blue"
          fullWidth
          loading={loading}
          style={{ padding: "0.75rem" }}
        >
          <LogIn size={18} />
          <span>Sign In</span>
        </Button>
      </form>

      {import.meta.env.DEV && demoAccounts.length > 0 && (
        <div
          style={{
            marginTop: "1.5rem",
            paddingTop: "1.25rem",
            borderTop: "1px solid var(--color-gray-100)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.375rem",
              fontSize: "var(--text-xs)",
              color: "var(--color-gray-500)",
              marginBottom: "0.75rem",
            }}
          >
            <Zap size={12} />
            <span>Quick Demo Login (Dev Only)</span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${demoAccounts.length}, 1fr)`,
              gap: "0.5rem",
            }}
          >
            {demoAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => submitCredentials(acc.email, acc.password)}
                style={{
                  padding: "0.5rem",
                  borderRadius: "var(--radius-lg)",
                  border: `1px solid ${acc.border}`,
                  background: acc.bg,
                  color: acc.color,
                  fontSize: "var(--text-xs)",
                  fontWeight: 600,
                }}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: "1.25rem",
          textAlign: "center",
          fontSize: "var(--text-xs)",
          color: "var(--color-gray-500)",
        }}
      >
        {portal === "client" ? (
          <span>
            Team member?{" "}
            <Link
              to="/company/login"
              style={{ color: "var(--color-primary-600)", fontWeight: 600 }}
            >
              Company Login
            </Link>
          </span>
        ) : (
          <span>
            Client?{" "}
            <Link to="/client/login" style={{ color: "var(--color-primary-600)", fontWeight: 600 }}>
              Client Login
            </Link>
          </span>
        )}
      </div>
    </div>
  );
}

export function ClientLoginPage() {
  return (
    <PortalLoginForm
      portal="client"
      title="Client Portal"
      subtitle="Sign in to track your service requests and updates"
      redirectTo="/client/dashboard"
      demoAccounts={[
        {
          label: "Client Demo",
          email: "client1@acme.local",
          password: "Client123!",
          bg: "var(--color-green-50)",
          border: "var(--color-green-200)",
          color: "var(--color-green-700)",
        },
      ]}
    />
  );
}

export function CompanyLoginPage() {
  return (
    <PortalLoginForm
      portal="company"
      title="Company Portal"
      subtitle="Sign in with your staff or manager credentials"
      redirectTo="/company/dashboard"
      demoAccounts={[
        {
          label: "Manager",
          email: "manager@servicehub.local",
          password: "Manager123!",
          bg: "var(--color-purple-50)",
          border: "var(--color-purple-200)",
          color: "var(--color-purple-700)",
        },
        {
          label: "Staff",
          email: "staff1@servicehub.local",
          password: "Staff123!",
          bg: "var(--color-blue-50)",
          border: "var(--color-blue-200)",
          color: "var(--color-blue-700)",
        },
      ]}
    />
  );
}

export function PortalSelectLoginPage() {
  return (
    <div>
      <h2
        style={{
          fontSize: "var(--text-2xl)",
          fontWeight: 700,
          color: "var(--color-gray-800)",
          textAlign: "center",
        }}
      >
        Welcome back
      </h2>
      <p
        style={{
          fontSize: "var(--text-sm)",
          color: "var(--color-gray-500)",
          textAlign: "center",
          marginTop: "0.25rem",
          marginBottom: "1.5rem",
        }}
      >
        Choose your portal to sign in
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <Link to="/client/login">
          <Button variant="primary-blue" fullWidth>
            <User size={18} />
            <span>Client Portal Login</span>
          </Button>
        </Link>
        <Link to="/company/login">
          <Button variant="secondary" fullWidth>
            <Building2 size={18} />
            <span>Company Staff / Manager Login</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
