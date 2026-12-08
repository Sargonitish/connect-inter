import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, CheckCircle2, Clock, FolderKanban, Loader2, Users } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { AlertBanner, Badge, Card, Skeleton, StatCard, Table } from "../../components";

export default function CompanyDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    apiClient
      .get("/dashboard/company")
      .then((res) => setData(res.data))
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton height="16rem" />;
  if (error) return <AlertBanner variant="error">{error}</AlertBanner>;

  const kpis = data?.kpis || {};
  const byStatus = data?.by_status || {};
  const total = Math.max(kpis.total_requests || 1, 1);

  const columns = [
    { key: "request_number", label: "Request #" },
    { key: "title", label: "Title" },
    { key: "client_name", label: "Client" },
    {
      key: "assigned_staff_name",
      label: "Assigned",
      render: (r) => r.assigned_staff_name || "Unassigned",
    },
    { key: "priority", label: "Priority", render: (r) => <Badge value={r.priority} /> },
    { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Company Dashboard</h1>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
          Live overview of service requests, clients, and team workload.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "1rem",
        }}
      >
        <StatCard
          icon={<FolderKanban size={20} />}
          label="Total Requests"
          value={kpis.total_requests ?? 0}
          color="purple"
        />
        <StatCard
          icon={<Clock size={20} />}
          label="Pending"
          value={kpis.pending_requests ?? 0}
          color="amber"
        />
        <StatCard
          icon={<Loader2 size={20} />}
          label="In Progress"
          value={kpis.in_progress_requests ?? 0}
          color="blue"
        />
        <StatCard
          icon={<CheckCircle2 size={20} />}
          label="Completed"
          value={kpis.completed_requests ?? 0}
          color="green"
        />
        <StatCard
          icon={<Users size={20} />}
          label="Clients"
          value={kpis.total_clients ?? 0}
          color="blue"
        />
        <StatCard
          icon={<Briefcase size={20} />}
          label="Active Services"
          value={kpis.active_services ?? 0}
          color="purple"
        />
      </div>

      <Card>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Requests by Status
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {Object.entries(byStatus).map(([status, count]) => (
            <div key={status}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "var(--text-xs)",
                  marginBottom: "0.25rem",
                }}
              >
                <span style={{ textTransform: "capitalize", fontWeight: 600 }}>
                  {status.replace(/_/g, " ")}
                </span>
                <span>{count}</span>
              </div>
              <div
                style={{
                  height: 8,
                  background: "var(--color-gray-100)",
                  borderRadius: "9999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.round((count / total) * 100)}%`,
                    height: "100%",
                    background: "var(--color-primary-600)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Recent Service Requests
        </h2>
        <Table
          columns={columns}
          rows={data?.recent_requests || []}
          onRowClick={(row) => navigate(`/company/requests/${row.id}`)}
        />
      </Card>
    </div>
  );
}
