import { useEffect, useState } from "react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { AlertBanner, Card, Skeleton } from "../../components";

export default function CompanyReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient
      .get("/dashboard/company")
      .then((res) => setData(res.data))
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton height="14rem" />;
  if (error) return <AlertBanner variant="error">{error}</AlertBanner>;

  const total = Math.max(data?.kpis?.total_requests || 1, 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Reports & Analytics</h1>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
          Live breakdown of service requests by status and priority.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1.5rem",
        }}
      >
        <Card>
          <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
            Status Distribution
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {Object.entries(data?.by_status || {}).map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "var(--text-sm)",
                }}
              >
                <span style={{ textTransform: "capitalize" }}>{k.replace(/_/g, " ")}</span>
                <strong>
                  {v} ({Math.round((v / total) * 100)}%)
                </strong>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
            Priority Distribution
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {Object.entries(data?.by_priority || {}).map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "var(--text-sm)",
                }}
              >
                <span style={{ textTransform: "capitalize" }}>{k}</span>
                <strong>
                  {v} ({Math.round((v / total) * 100)}%)
                </strong>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
