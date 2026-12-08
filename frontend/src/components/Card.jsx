export function Card({ children, hoverable = false, className = "", ...props }) {
  return (
    <div className={`card ${hoverable ? "card--hoverable" : ""} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function StatCard({ icon, label, value, color = "blue" }) {
  return (
    <div className="stat-card">
      {icon && <div className={`stat-card__icon stat-card__icon--${color}`}>{icon}</div>}
      <div>
        <div className="stat-card__value">{value}</div>
        <div className="stat-card__label">{label}</div>
      </div>
    </div>
  );
}
