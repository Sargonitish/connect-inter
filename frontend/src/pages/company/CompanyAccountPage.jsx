import { useEffect, useState } from "react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { AlertBanner, Badge, Button, Card, Input, Skeleton, Table } from "../../components";

export default function CompanyAccountPage() {
  const { user } = useAuth();
  const isManager = user?.role === "company_manager" || user?.role === "super_admin";
  const { addToast } = useToast();

  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", website: "" });
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient
      .get("/companies/current")
      .then((res) => {
        const c = res.data.company;
        setForm({
          name: c.name || "",
          email: c.email || "",
          phone: c.phone || "",
          address: c.address || "",
          website: c.website || "",
        });
        setStaff(res.data.staff || []);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiClient.patch("/companies/current", form);
      addToast("Company details updated!", "success");
    } catch (err) {
      addToast(extractApiError(err).message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton height="14rem" />;
  if (error) return <AlertBanner variant="error">{error}</AlertBanner>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Company Account & Team</h1>

      <Card style={{ maxWidth: "640px" }}>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Organization Details
        </h2>
        <form
          onSubmit={handleSave}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <Input
            label="Company Name"
            disabled={!isManager}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Email"
            disabled={!isManager}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Phone"
            disabled={!isManager}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Address"
            disabled={!isManager}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <Input
            label="Website"
            disabled={!isManager}
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
          {isManager && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button type="submit" variant="primary-blue" loading={saving}>
                Save Changes
              </Button>
            </div>
          )}
        </form>
      </Card>

      <Card>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Active Staff Roster
        </h2>
        <Table
          columns={[
            { key: "full_name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "job_title", label: "Job Title", render: (r) => r.job_title || "—" },
            { key: "staff_role", label: "Role", render: (r) => <Badge value={r.staff_role} /> },
          ]}
          rows={staff}
        />
      </Card>
    </div>
  );
}
