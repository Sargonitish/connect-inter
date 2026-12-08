import { useEffect, useState } from "react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { AlertBanner, Button, Card, Input, Skeleton } from "../../components";

export default function ClientProfilePage() {
  const { restoreSession } = useAuth();
  const { addToast } = useToast();
  const [form, setForm] = useState({ email: "", full_name: "", phone: "", location: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient
      .get("/profile")
      .then((res) => {
        const u = res.data.user;
        setForm({
          email: u.email || "",
          full_name: u.profile?.full_name || "",
          phone: u.profile?.phone || "",
          location: u.profile?.location || "",
        });
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.full_name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await apiClient.patch("/profile", {
        full_name: form.full_name,
        phone: form.phone,
        location: form.location,
      });
      await restoreSession();
      addToast("Profile updated successfully!", "success");
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton height="14rem" />;

  return (
    <div style={{ maxWidth: "600px", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 700 }}>My Profile</h1>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-gray-500)" }}>
          Update your contact information.
        </p>
      </div>

      <Card>
        {error && (
          <div style={{ marginBottom: "1rem" }}>
            <AlertBanner variant="error">{error}</AlertBanner>
          </div>
        )}
        <form
          onSubmit={handleSave}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <Input label="Email Address" value={form.email} disabled />
          <Input
            label="Full Name"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button type="submit" variant="primary-blue" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
