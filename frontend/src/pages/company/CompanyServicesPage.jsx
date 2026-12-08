import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { AlertBanner, Badge, Button, Input, Modal, Table, Textarea } from "../../components";

export default function CompanyServicesPage() {
  const { user } = useAuth();
  const isManager = user?.role === "company_manager" || user?.role === "super_admin";
  const { addToast } = useToast();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    base_price: "",
    estimated_timeline: "",
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/services");
      setServices(res.data.items || []);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiClient.post("/services", {
        ...form,
        base_price: form.base_price || null,
      });
      addToast("Service created!", "success");
      setModalOpen(false);
      setForm({ name: "", description: "", base_price: "", estimated_timeline: "" });
      load();
    } catch (err) {
      addToast(extractApiError(err).message, "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (svc) => {
    try {
      await apiClient.patch(`/services/${svc.id}`, { is_active: !svc.is_active });
      addToast("Service updated!", "success");
      load();
    } catch (err) {
      addToast(extractApiError(err).message, "error");
    }
  };

  const columns = [
    { key: "name", label: "Service Name" },
    {
      key: "base_price",
      label: "Base Price",
      render: (r) => (r.base_price ? `$${r.base_price}` : "Custom"),
    },
    { key: "estimated_timeline", label: "Timeline", render: (r) => r.estimated_timeline || "—" },
    {
      key: "is_active",
      label: "Status",
      render: (r) => (
        <Badge variant={r.is_active ? "green" : "gray"}>
          {r.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    ...(isManager
      ? [
          {
            key: "actions",
            label: "Action",
            render: (r) => (
              <Button variant="secondary" size="sm" onClick={() => toggleActive(r)}>
                {r.is_active ? "Deactivate" : "Activate"}
              </Button>
            ),
          },
        ]
      : []),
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
          <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Services Catalog</h1>
          <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
            Manage service offerings visible to clients and on the landing page.
          </p>
        </div>
        {isManager && (
          <Button variant="primary-blue" onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            <span>New Service</span>
          </Button>
        )}
      </div>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}
      <Table columns={columns} rows={services} loading={loading} />

      <Modal open={modalOpen} title="Add New Service" onClose={() => setModalOpen(false)}>
        <form
          onSubmit={handleCreate}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <Input
            label="Service Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Textarea
            label="Description"
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Input
            label="Base Price ($)"
            type="number"
            step="0.01"
            value={form.base_price}
            onChange={(e) => setForm({ ...form, base_price: e.target.value })}
          />
          <Input
            label="Estimated Timeline"
            value={form.estimated_timeline}
            onChange={(e) => setForm({ ...form, estimated_timeline: e.target.value })}
            placeholder="e.g., 2-4 weeks"
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary-blue" loading={saving}>
              Create Service
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
