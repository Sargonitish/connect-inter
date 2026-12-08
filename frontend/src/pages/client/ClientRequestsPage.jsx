import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
  Textarea,
} from "../../components";

export default function ClientRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [meta, setMeta] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    service_id: "",
    title: "",
    description: "",
    priority: "medium",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { addToast } = useToast();

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get("/requests", {
        params: {
          page,
          per_page: 10,
          status: statusFilter || undefined,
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
  }, [page, statusFilter, search]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    apiClient
      .get("/services")
      .then((res) => {
        const list = res.data.items || [];
        setServices(list);
        if (list.length) {
          setForm((prev) => ({ ...prev, service_id: prev.service_id || String(list[0].id) }));
        }
      })
      .catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.service_id || form.title.trim().length < 3 || form.description.trim().length < 10) {
      setFormError("Select a service, enter a title (3+ chars), and description (10+ chars).");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      await apiClient.post("/requests", {
        ...form,
        service_id: Number(form.service_id),
      });
      addToast("Service request created!", "success");
      setModalOpen(false);
      setForm((prev) => ({ ...prev, title: "", description: "", priority: "medium" }));
      fetchRequests();
    } catch (err) {
      setFormError(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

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
          <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>My Service Requests</h1>
          <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
            Create and monitor all of your project requests.
          </p>
        </div>
        <Button variant="primary-blue" onClick={() => setModalOpen(true)}>
          <Plus size={16} />
          <span>New Request</span>
        </Button>
      </div>

      <Card
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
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
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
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
      </Card>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}

      <Table
        columns={columns}
        rows={requests}
        loading={loading}
        emptyTitle="No matching requests found"
        onRowClick={(row) => navigate(`/client/requests/${row.id}`)}
      />
      <Pagination meta={meta} onPageChange={setPage} />

      <Modal open={modalOpen} title="New Service Request" onClose={() => setModalOpen(false)}>
        <form
          onSubmit={handleCreate}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          {formError && <AlertBanner variant="error">{formError}</AlertBanner>}
          <Select
            label="Service"
            required
            value={form.service_id}
            onChange={(e) => setForm({ ...form, service_id: e.target.value })}
            options={services.map((s) => ({ value: String(s.id), label: s.name }))}
          />
          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Brief project title"
          />
          <Select
            label="Priority"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
              { value: "urgent", label: "Urgent" },
            ]}
          />
          <Textarea
            label="Description"
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe your project goals and requirements..."
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary-blue" loading={submitting}>
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
