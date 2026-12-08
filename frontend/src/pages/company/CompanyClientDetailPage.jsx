import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { AlertBanner, Badge, Button, Card, Skeleton, Table } from "../../components";

export default function CompanyClientDetailPage() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    apiClient
      .get(`/clients/${id}`)
      .then((res) => {
        setClient(res.data.client);
        setRequests(res.data.requests || []);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton height="14rem" />;
  if (error) return <AlertBanner variant="error">{error}</AlertBanner>;
  if (!client) return null;

  const columns = [
    { key: "request_number", label: "Request #" },
    { key: "title", label: "Title" },
    { key: "priority", label: "Priority", render: (r) => <Badge value={r.priority} /> },
    { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <Link to="/company/clients">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} />
            <span>Back</span>
          </Button>
        </Link>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>{client.full_name}</h1>
      </div>

      <Card>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1rem",
            fontSize: "var(--text-sm)",
          }}
        >
          <div>
            <strong>Email:</strong> {client.email}
          </div>
          <div>
            <strong>Company:</strong> {client.company_name || "—"}
          </div>
          <div>
            <strong>Industry:</strong> {client.industry || "—"}
          </div>
          <div>
            <strong>Phone:</strong> {client.phone || "—"}
          </div>
        </div>
      </Card>

      <Card>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Client Requests
        </h2>
        <Table
          columns={columns}
          rows={requests}
          onRowClick={(row) => navigate(`/company/requests/${row.id}`)}
        />
      </Card>
    </div>
  );
}
