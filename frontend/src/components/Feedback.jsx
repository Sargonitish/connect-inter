import { AlertCircle, CheckCircle2, Inbox, Info } from "lucide-react";

const STATUS_BADGE_MAP = {
  pending: "amber",
  in_progress: "blue",
  in_review: "purple",
  completed: "green",
  cancelled: "red",
  low: "gray",
  medium: "blue",
  high: "amber",
  urgent: "red",
  new: "purple",
  reviewed: "blue",
  converted: "green",
  archived: "gray",
};

export function Badge({ children, variant, value }) {
  const resolved = variant || STATUS_BADGE_MAP[value] || "gray";
  const text = children || (typeof value === "string" ? value.replace(/_/g, " ") : "");
  return <span className={`badge badge--${resolved}`}>{text}</span>;
}

export function AlertBanner({ variant = "error", children }) {
  const Icon = variant === "success" ? CheckCircle2 : variant === "info" ? Info : AlertCircle;
  return (
    <div className={`alert alert--${variant}`} role="alert">
      <Icon size={18} style={{ flexShrink: 0, marginTop: 1 }} />
      <div>{children}</div>
    </div>
  );
}

export function Skeleton({ height = "1rem", width = "100%", className = "" }) {
  return <div className={`skeleton ${className}`} style={{ height, width }} aria-hidden="true" />;
}

export function EmptyState({ title = "No records found", description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Inbox size={22} />
      </div>
      <h3 style={{ color: "var(--color-gray-800)", marginBottom: "0.25rem" }}>{title}</h3>
      {description && (
        <p style={{ fontSize: "var(--text-sm)", marginBottom: "1rem" }}>{description}</p>
      )}
      {action}
    </div>
  );
}
