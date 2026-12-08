import { useCallback, useEffect, useState } from "react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { AlertBanner, Badge, Card, Pagination, Select, Table } from "../../components";

export default function CompanyQuotesPage() {
  const { user } = useAuth();
  const isManager = user?.role === "company_manager" || user?.role === "super_admin";
  const { addToast } = useToast();

  const [quotes, setQuotes] = useState([]);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/quotes", {
        params: { page, per_page: 10, status: status || undefined },
      });
      setQuotes(res.data.items || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (id, nextStatus) => {
    try {
      await apiClient.patch(`/quotes/${id}`, { status: nextStatus });
      addToast("Quote status updated!", "success");
      load();
    } catch (err) {
      addToast(extractApiError(err).message, "error");
    }
  };

  const columns = [
    { key: "reference_code", label: "Ref #" },
    { key: "full_name", label: "Contact" },
    { key: "email", label: "Email" },
    { key: "website_type", label: "Website Type" },
    { key: "expected_timeline", label: "Timeline" },
    { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
    ...(isManager
      ? [
          {
            key: "manage",
            label: "Update",
            render: (r) => (
              <Select
                aria-label={`Status for ${r.reference_code}`}
                value={r.status}
                onChange={(e) => changeStatus(r.id, e.target.value)}
                options={[
                  { value: "new", label: "New" },
                  { value: "reviewed", label: "Reviewed" },
                  { value: "converted", label: "Converted" },
                  { value: "archived", label: "Archived" },
                ]}
              />
            ),
          },
        ]
      : []),
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Quote Enquiries</h1>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
          Incoming project enquiries submitted from the public 8-step wizard.
        </p>
      </div>

      <Card style={{ maxWidth: "280px" }}>
        <Select
          label="Filter by Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Statuses" },
            { value: "new", label: "New" },
            { value: "reviewed", label: "Reviewed" },
            { value: "converted", label: "Converted" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </Card>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}
      <Table
        columns={columns}
        rows={quotes}
        loading={loading}
        emptyTitle="No quote enquiries yet"
      />
      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
