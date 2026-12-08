import { useCallback, useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import { AlertBanner, Button, Card, EmptyState, Pagination, Skeleton } from "../../components";

export default function ClientNotificationsPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/notifications", { params: { page, per_page: 15 } });
      setItems(res.data.items || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id) => {
    try {
      await apiClient.patch(`/notifications/${id}/read`);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      addToast("Marked as read", "success");
    } catch (err) {
      addToast(extractApiError(err).message, "error");
    }
  };

  if (loading) return <Skeleton height="12rem" />;
  if (error) return <AlertBanner variant="error">{error}</AlertBanner>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>Notifications</h1>

      {!items.length ? (
        <Card>
          <EmptyState title="No notifications" description="You have no updates yet." />
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {items.map((n) => (
            <Card
              key={n.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                borderColor: n.is_read ? "var(--color-gray-100)" : "var(--color-primary-200)",
                background: n.is_read ? "var(--color-white)" : "var(--color-primary-50)",
              }}
            >
              <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                <Bell
                  size={18}
                  color={n.is_read ? "var(--color-gray-400)" : "var(--color-primary-600)"}
                  style={{ marginTop: 2 }}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>{n.title}</div>
                  <div style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-600)" }}>
                    {n.message}
                  </div>
                  <div
                    style={{
                      fontSize: "var(--text-xs)",
                      color: "var(--color-gray-400)",
                      marginTop: "0.25rem",
                    }}
                  >
                    {new Date(n.created_at).toLocaleString()}
                  </div>
                </div>
              </div>
              {!n.is_read && (
                <Button variant="secondary" size="sm" onClick={() => markRead(n.id)}>
                  <Check size={14} />
                  <span>Mark Read</span>
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
