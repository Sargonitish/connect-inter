import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, CheckCircle2, Clock, FolderKanban, Loader2 } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { AlertBanner, Badge, Button, Card, Skeleton, StatCard, Table } from "../../components";

export default function ClientDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    apiClient
      .get("/dashboard/client")
      .then((res) => setData(res.data))
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <Skeleton height="5rem" />
        <Skeleton height="12rem" />
      </div>
    );
  }

  if (error) {
    return <AlertBanner variant="error">{error}</AlertBanner>;
  }

  const counts = data?.counts || {};
  const columns = [
    { key: "request_number", label: "Request #" },
    { key: "title", label: "Title" },
    { key: "service_name", label: "Service" },
    { key: "priority", label: "Priority", render: (r) => <Badge value={r.priority} /> },
    { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Client Dashboard</h1>
          <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
            Track your active service requests and updates.
          </p>
        </div>
        <Link to="/client/requests">
          <Button variant="primary-blue">View All Requests</Button>
        </Link>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
        }}
      >
        <StatCard
          icon={<FolderKanban size={20} />}
          label="Total Requests"
          value={data?.total_requests ?? 0}
          color="purple"
        />
        <StatCard
          icon={<Clock size={20} />}
          label="Pending"
          value={counts.pending ?? 0}
          color="amber"
        />
        <StatCard
          icon={<Loader2 size={20} />}
          label="In Progress"
          value={counts.in_progress ?? 0}
          color="blue"
        />
        <StatCard
          icon={<CheckCircle2 size={20} />}
          label="Completed"
          value={counts.completed ?? 0}
          color="green"
        />
      </div>

      {data?.unread_notifications > 0 && (
        <AlertBanner variant="info">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Bell size={16} />
            <span>
              You have <strong>{data.unread_notifications}</strong> unread notification(s).{" "}
              <Link
                to="/client/notifications"
                style={{ textDecoration: "underline", fontWeight: 600 }}
              >
                View notifications
              </Link>
            </span>
          </div>
        </AlertBanner>
      )}

      <Card>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Recent Service Requests
        </h2>
        <Table
          columns={columns}
          rows={data?.recent_requests || []}
          emptyTitle="No service requests yet"
          onRowClick={(row) => navigate(`/client/requests/${row.id}`)}
        />
      </Card>
    </div>
  );
}
