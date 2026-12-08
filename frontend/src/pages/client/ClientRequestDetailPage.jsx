import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { AlertBanner, Badge, Button, Card, Skeleton } from "../../components";

export default function ClientRequestDetailPage() {
  const { id } = useParams();
  const [req, setReq] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient
      .get(`/requests/${id}`)
      .then((res) => {
        setReq(res.data.request);
        setHistory(res.data.history || []);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton height="16rem" />;
  if (error) return <AlertBanner variant="error">{error}</AlertBanner>;
  if (!req) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <Link to="/client/requests">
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
          Service: <strong>{req.service_name}</strong>
          {req.assigned_staff_name && (
            <>
              {" "}
              • Assigned to: <strong>{req.assigned_staff_name}</strong>
            </>
          )}
          {req.due_date && (
            <>
              {" "}
              • Due: <strong>{req.due_date}</strong>
            </>
          )}
        </p>
        <p style={{ color: "var(--color-gray-700)", lineHeight: 1.6 }}>{req.description}</p>
      </Card>

      <Card>
        <h3 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Progress Timeline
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
