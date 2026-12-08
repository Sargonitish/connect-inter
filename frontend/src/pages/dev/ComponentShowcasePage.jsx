import { useState } from "react";
import { FolderKanban, Mail, Users } from "lucide-react";
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  StatCard,
  Table,
  Textarea,
} from "../../components";
import { useToast } from "../../context/ToastContext";

export default function ComponentShowcasePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { addToast } = useToast();

  const columns = [
    { key: "code", label: "Request #" },
    { key: "title", label: "Title" },
    { key: "status", label: "Status", render: (row) => <Badge value={row.status} /> },
  ];
  const rows = [
    { id: 1, code: "REQ-2026-001", title: "Corporate Website Redesign", status: "in_progress" },
    { id: 2, code: "REQ-2026-002", title: "E-commerce Checkout Flow", status: "completed" },
    { id: 3, code: "REQ-2026-003", title: "Landing Page Campaign", status: "pending" },
  ];

  return (
    <div
      style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "2rem 1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "2rem",
      }}
    >
      <div>
        <h1 style={{ fontSize: "var(--text-3xl)", fontWeight: 700 }}>
          Component Showcase (Dev Only)
        </h1>
        <p style={{ color: "var(--color-gray-500)", marginTop: "0.25rem" }}>
          Visual verification of reusable design-token components, variants, and states.
        </p>
      </div>

      <Card>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Buttons
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <Button variant="primary-purple">Primary Purple</Button>
          <Button variant="primary-blue">Primary Blue</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary-blue" loading>
            Loading
          </Button>
          <Button variant="primary-purple" disabled>
            Disabled
          </Button>
          <Button variant="secondary" onClick={() => addToast("Toast triggered!", "success")}>
            Trigger Toast
          </Button>
          <Button variant="primary-blue" onClick={() => setModalOpen(true)}>
            Open Modal
          </Button>
        </div>
      </Card>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        <StatCard
          icon={<FolderKanban size={20} />}
          label="Total Requests"
          value="32"
          color="purple"
        />
        <StatCard icon={<Users size={20} />} label="Active Clients" value="6" color="blue" />
      </div>

      <Card>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Form Controls & Alerts
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          <Input
            label="Email Address"
            required
            icon={<Mail size={16} />}
            placeholder="you@example.com"
          />
          <Input label="Error State" error="This field is required." placeholder="Invalid value" />
          <Select
            label="Priority"
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
        </div>
        <Textarea
          label="Project Description"
          rows={3}
          placeholder="Describe your requirements..."
        />
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "1rem" }}>
          <AlertBanner variant="error">Invalid email or password.</AlertBanner>
          <AlertBanner variant="success">Quote submitted successfully.</AlertBanner>
          <AlertBanner variant="info">Status history updated.</AlertBanner>
        </div>
      </Card>

      <Card>
        <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "1rem" }}>
          Table, Badges & Pagination
        </h2>
        <Table columns={columns} rows={rows} />
        <Pagination meta={{ page, total_pages: 3, total: 9 }} onPageChange={setPage} />
      </Card>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1rem",
        }}
      >
        <Card>
          <h3 style={{ marginBottom: "0.75rem" }}>Loading Skeleton</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <Skeleton height="1.5rem" width="60%" />
            <Skeleton height="1rem" />
            <Skeleton height="1rem" width="80%" />
          </div>
        </Card>
        <Card>
          <EmptyState title="No Notifications" description="You are all caught up." />
        </Card>
      </div>

      <Modal open={modalOpen} title="Sample Modal" onClose={() => setModalOpen(false)}>
        <p style={{ color: "var(--color-gray-600)", marginBottom: "1rem" }}>
          Modal dialog rendered with centralized design tokens.
        </p>
        <Button variant="primary-blue" onClick={() => setModalOpen(false)}>
          Close
        </Button>
      </Modal>
    </div>
  );
}
