import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { AlertBanner, Button, Card, Input, Modal, Pagination, Table } from "../../components";

export default function CompanyClientsPage() {
  const { user } = useAuth();
  const isManager = user?.role === "company_manager" || user?.role === "super_admin";
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    company_name: "",
    phone: "",
    industry: "",
  });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/clients", {
        params: { page, per_page: 10, search: search.trim() || undefined },
      });
      setClients(res.data.items || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await apiClient.post("/clients", form);
      addToast("Client created!", "success");
      setModalOpen(false);
      setForm({
        full_name: "",
        email: "",
        password: "",
        company_name: "",
        phone: "",
        industry: "",
      });
      load();
    } catch (err) {
      setFormError(extractApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: "full_name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "company_name", label: "Company", render: (r) => r.company_name || "—" },
    { key: "industry", label: "Industry", render: (r) => r.industry || "—" },
    { key: "phone", label: "Phone", render: (r) => r.phone || "—" },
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
          <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Clients</h1>
          <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
            Directory of client accounts and organizations.
          </p>
        </div>
        {isManager && (
          <Button variant="primary-blue" onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>Add Client</span>
          </Button>
        )}
      </div>

      <Card>
        <Input
          label="Search Clients"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name, email, or company..."
        />
      </Card>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}

      <Table
        columns={columns}
        rows={clients}
        loading={loading}
        emptyTitle="No clients found"
        onRowClick={(row) => navigate(`/company/clients/${row.id}`)}
      />
      <Pagination meta={meta} onPageChange={setPage} />

      <Modal open={modalOpen} title="Add Client Account" onClose={() => setModalOpen(false)}>
        <form
          onSubmit={handleCreate}
          style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}
        >
          {formError && <AlertBanner variant="error">{formError}</AlertBanner>}
          <Input
            label="Full Name"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Temporary Password"
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Min 8 chars, upper, lower, digit"
          />
          <Input
            label="Company Name"
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Industry"
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary-blue" loading={saving}>
              Create Client
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
