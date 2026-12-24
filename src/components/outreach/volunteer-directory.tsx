import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";

import { createCsv, type CsvRow } from "@/lib/volunteer-csv";
import type { VolunteerSubmissionRow } from "@/lib/supabase";

type VolunteerDirectoryProps = {
  volunteers: VolunteerSubmissionRow[];
  loading: boolean;
  error: string;
};

const fallbackColumns = ["id", "name", "location", "skill", "contact", "created_at"];
const columnLabels: Record<string, string> = {
  created_at: "Submitted at",
  location: "Location / LGA",
  skill: "Skill / role",
  contact: "Contact",
  whatsapp_number: "WhatsApp",
};

function displayCell(value: unknown) {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function displayColumn(column: string) {
  return (
    columnLabels[column] ??
    column.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

export function VolunteerDirectory({ volunteers, loading, error }: VolunteerDirectoryProps) {
  const [search, setSearch] = useState("");
  const rows = useMemo<CsvRow[]>(
    () =>
      volunteers.map((volunteer) =>
        Object.fromEntries(
          Object.entries(volunteer).map(([column, value]) => [column, displayCell(value)]),
        ),
      ),
    [volunteers],
  );
  const columns = rows.length ? Object.keys(rows[0]) : fallbackColumns;
  const filteredRows = rows.filter((row) =>
    Object.values(row).some((value) => value.toLowerCase().includes(search.trim().toLowerCase())),
  );

  function exportCsv() {
    const csv = createCsv(columns, filteredRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `binyui-volunteers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="volunteer-directory" aria-labelledby="volunteers-heading">
      <div className="volunteer-directory-heading">
        <div>
          <span className="small-label">CHAIRMAN ACCESS</span>
          <h2 id="volunteers-heading">Volunteers</h2>
        </div>
        <button
          className="button primary"
          type="button"
          onClick={exportCsv}
          disabled={loading || Boolean(error) || filteredRows.length === 0}
        >
          <Download size={17} /> Export CSV
        </button>
      </div>
      <label className="volunteer-search" htmlFor="volunteer-search">
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">Search volunteers</span>
        <input
          id="volunteer-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search volunteers…"
          disabled={loading || Boolean(error)}
        />
      </label>
      {loading ? (
        <p role="status">Loading volunteer submissions…</p>
      ) : error ? (
        <p className="form-feedback" role="alert">
          {error}
        </p>
      ) : filteredRows.length === 0 ? (
        <p className="admin-empty">
          {rows.length === 0
            ? "No volunteer submissions yet."
            : "No volunteers match your search."}
        </p>
      ) : (
        <div className="volunteer-table-scroll">
          <table className="volunteer-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th scope="col" key={column}>
                    {displayColumn(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, index) => (
                <tr key={row.id || `${row.created_at}-${index}`}>
                  {columns.map((column) => (
                    <td key={column}>{row[column]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="volunteer-result-count">
        {loading || error ? "" : `${filteredRows.length} volunteer${filteredRows.length === 1 ? "" : "s"}`}
      </p>
    </section>
  );
}
