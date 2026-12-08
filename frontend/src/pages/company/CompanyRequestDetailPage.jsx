import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { AlertBanner, Badge, Button, Card, Select, Skeleton, Textarea } from "../../components";

export default function CompanyRequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const isManager = user?.role === "company_manager" || user?.role === "super_admin";

  const [req, setReq] = useState(null);
  const [history, setHistory] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [newStatus, setNewStatus] = useState("");
  const [note, setNote] = useState("");
  const [assignedStaffId, setAssignedStaffId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiClient.get(`/requests/${id}`), apiClient.get("/companies/current")])
      .then(([reqRes, compRes]) => {
        const r = reqRes.data.request;
        setReq(r);
        setHistory(reqRes.data.history || []);
        setNewStatus(r.status);
        setAssignedStaffId(r.assigned_staff_id ? String(r.assigned_staff_id) : "");
        setStaffList(compRes.data.staff || []);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiClient.patch(`/requests/${id}/status`, {
        status: newStatus,
        note: note.trim() || undefined,
      });
      setReq(res.data.request);
      setHistory(res.data.history || []);
      setNote("");
      addToast("Status updated and client notified!", "success");
    } catch (err) {
      addToast(extractApiError(err).message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiClient.patch(`/requests/${id}/assign`, {
        assigned_staff_id: assignedStaffId ? Number(assignedStaffId) : null,
      });
      setReq(res.data.request);
      addToast("Assignment updated!", "success");
    } catch (err) {
      addToast(extractApiError(err).message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton height="16rem" />;
  if (error) return <AlertBanner variant="error">{error}</AlertBanner>;
  if (!req) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
        <Link to="/company/requests">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} />
            <span>Back</span>
          </Button>
        </Link>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>{req.request_number}</h1>
        <Badge value={req.status} />
        <Badge value={req.priority} />
      </div>

      <Card>
        <h2 style={{ fontSize: "var(--text-xl)", fontWeight: 700, marginBottom: "0.5rem" }}>
          {req.title}
        </h2>
        <p
          style={{
            fontSize: "var(--text-sm)",
            color: "var(--color-gray-500)",
            marginBottom: "1rem",
          }}
        >
          Client: <strong>{req.client_name}</strong> • Service: <strong>{req.service_name}</strong>
          {req.due_date && (
            <>
              {" "}
              • Due: <strong>{req.due_date}</strong>
            </>
          )}
        </p>
        <p style={{ color: "var(--color-gray-700)", lineHeight: 1.6 }}>{req.description}</p>
      </Card>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1rem",
        }}
      >
        <Card>
          <h3 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
            Update Status
          </h3>
          <form
            onSubmit={handleStatusUpdate}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <Select
              label="Status"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              options={[
                { value: "pending", label: "Pending" },
                { value: "in_progress", label: "In Progress" },
                { value: "in_review", label: "In Review" },
                { value: "completed", label: "Completed" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />
            <Textarea
              label="Status Note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional update note for the client..."
            />
            <Button type="submit" variant="primary-blue" loading={saving}>
              Update Status
            </Button>
          </form>
        </Card>

        {isManager && (
          <Card>
            <h3 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
              Assign Staff
            </h3>
            <form
              onSubmit={handleAssign}
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              <Select
                label="Assigned Staff Member"
                value={assignedStaffId}
                onChange={(e) => setAssignedStaffId(e.target.value)}
                options={[
                  { value: "", label: "Unassigned" },
                  ...staffList.map((s) => ({
                    value: String(s.id),
                    label: `${s.full_name} (${s.job_title || s.staff_role})`,
                  })),
                ]}
              />
              <Button type="submit" variant="primary-blue" loading={saving}>
                Save Assignment
              </Button>
            </form>
          </Card>
        )}
      </div>

      <Card>
        <h3 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Status History
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {history.map((item) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-start",
                paddingLeft: "0.75rem",
                borderLeft: "2px solid var(--color-primary-200)",
              }}
            >
              <Clock
                size={16}
                color="var(--color-primary-600)"
                style={{ marginTop: 2, flexShrink: 0 }}
              />
              <div>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}
                >
                  <Badge value={item.to_status} />
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--color-gray-500)" }}>
                    by {item.changed_by_name} • {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>
                {item.note && (
                  <p
                    style={{
                      fontSize: "var(--text-sm)",
                      color: "var(--color-gray-700)",
                      marginTop: "0.25rem",
                    }}
                  >
                    {item.note}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
