import Button from "./Button";
import { EmptyState, Skeleton } from "./Feedback";

export function Table({ columns = [], rows = [], loading = false, emptyTitle, onRowClick }) {
  if (loading) {
    return (
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <Skeleton height="2rem" />
        <Skeleton height="2rem" />
        <Skeleton height="2rem" />
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="card">
        <EmptyState title={emptyTitle || "No data available"} />
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr
              key={row.id || idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={onRowClick ? { cursor: "pointer" } : undefined}
            >
              {columns.map((col) => (
                <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total_pages <= 1) return null;

  return (
    <div className="pagination">
      <span>
        Page {meta.page} of {meta.total_pages} ({meta.total} total)
      </span>
      <div className="pagination__actions">
        <Button
          variant="secondary"
          size="sm"
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={meta.page >= meta.total_pages}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
