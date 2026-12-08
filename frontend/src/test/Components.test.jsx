import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Badge, Button, Input, Modal, Table } from "../components";

describe("Reusable UI Components", () => {
  it("renders Button with loading and disabled states", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const btn = screen.getByRole("button", { name: /save/i });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders Input label, required indicator, and error message", () => {
    render(<Input label="Email" required error="Email is invalid" />);
    expect(screen.getByLabelText(/email/i)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Email is invalid")).toBeInTheDocument();
  });

  it("renders Table rows and Badge statuses", () => {
    render(
      <Table
        columns={[
          { key: "title", label: "Title" },
          { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
        ]}
        rows={[{ id: 1, title: "Build Site", status: "in_progress" }]}
      />,
    );
    expect(screen.getByText("Build Site")).toBeInTheDocument();
    expect(screen.getByText("in progress")).toBeInTheDocument();
  });

  it("renders Modal when open and closes on button click", () => {
    const onClose = vi.fn();
    render(
      <Modal open title="Confirm Action" onClose={onClose}>
        <p>Body</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog", { name: /confirm action/i })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Close modal"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
