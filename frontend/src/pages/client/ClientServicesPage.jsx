import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import {
  AlertBanner,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
  Textarea,
} from "../../components";

export default function ClientServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedService, setSelectedService] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    apiClient
      .get("/services")
      .then((res) => setServices(res.data.items || []))
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (title.trim().length < 3 || description.trim().length < 10) {
      setFormError("Please enter a title (3+ chars) and description (10+ chars).");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      const res = await apiClient.post("/requests", {
        service_id: selectedService.id,
        title,
        description,
        priority,
      });
      addToast("Service request submitted!", "success");
      setSelectedService(null);
      navigate(`/client/requests/${res.data.request.id}`);
    } catch (err) {
      setFormError(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Skeleton height="14rem" />;
  if (error) return <AlertBanner variant="error">{error}</AlertBanner>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Available Services</h1>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
          Select a service to submit a new project request.
        </p>
      </div>

      {!services.length ? (
        <Card>
          <EmptyState title="No active services" />
        </Card>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1rem",
          }}
        >
          {services.map((svc) => (
            <Card
              key={svc.id}
              hoverable
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "1rem",
              }}
            >
              <div>
                <div
                  className="service-card__icon"
                  style={{
                    background: "var(--color-primary-50)",
                    color: "var(--color-primary-600)",
                  }}
                >
                  <Briefcase size={20} />
                </div>
                <h2
                  style={{ fontSize: "var(--text-lg)", fontWeight: 700, marginBottom: "0.375rem" }}
                >
                  {svc.name}
                </h2>
                <p
                  style={{
                    fontSize: "var(--text-sm)",
                    color: "var(--color-gray-600)",
                    lineHeight: 1.5,
                  }}
                >
                  {svc.description}
                </p>
                <div
                  style={{
                    marginTop: "0.75rem",
                    fontSize: "var(--text-xs)",
                    color: "var(--color-gray-500)",
                  }}
                >
                  {svc.base_price && <span>From ${svc.base_price}</span>}
                  {svc.estimated_timeline && <span> • {svc.estimated_timeline}</span>}
                </div>
              </div>
              <Button
                variant="primary-blue"
                onClick={() => {
                  setSelectedService(svc);
                  setTitle("");
                  setDescription("");
                  setFormError("");
                }}
              >
                Request This Service
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedService)}
        title={`Request: ${selectedService?.name || ""}`}
        onClose={() => setSelectedService(null)}
      >
        <form
          onSubmit={handleCreate}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          {formError && <AlertBanner variant="error">{formError}</AlertBanner>}
          <Input
            label="Project Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Company Website Revamp"
          />
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
              { value: "urgent", label: "Urgent" },
            ]}
          />
          <Textarea
            label="Requirements"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your goals and timeline..."
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
            <Button variant="secondary" onClick={() => setSelectedService(null)}>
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
