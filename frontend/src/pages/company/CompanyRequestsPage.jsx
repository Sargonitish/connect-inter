import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient, { extractApiError } from "../../services/apiClient";
import { AlertBanner, Badge, Card, Input, Pagination, Select, Table } from "../../components";

export default function CompanyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get("/requests", {
        params: {
          page,
          per_page: 10,
          status: status || undefined,
          priority: priority || undefined,
          search: search.trim() || undefined,
        },
      });
      setRequests(res.data.items || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page, status, priority, search]);

  useEffect(() => {
    load();
  }, [load]);

  const columns = [
    { key: "request_number", label: "Request #" },
    { key: "title", label: "Title" },
    { key: "client_name", label: "Client" },
    { key: "service_name", label: "Service" },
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
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Service Requests</h1>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
          Review, assign, and update client service requests.
        </p>
      </div>

      <Card
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1rem",
        }}
      >
        <Input
          label="Search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search title or REQ-#..."
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Statuses" },
            { value: "pending", label: "Pending" },
            { value: "in_progress", label: "In Progress" },
            { value: "in_review", label: "In Review" },
            { value: "completed", label: "Completed" },
            { value: "cancelled", label: "Cancelled" },
          ]}
        />
        <Select
          label="Priority"
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Priorities" },
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
            { value: "urgent", label: "Urgent" },
          ]}
        />
      </Card>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}

      <Table
        columns={columns}
        rows={requests}
        loading={loading}
        emptyTitle="No service requests match your filters"
        onRowClick={(row) => navigate(`/company/requests/${row.id}`)}
      />
      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
