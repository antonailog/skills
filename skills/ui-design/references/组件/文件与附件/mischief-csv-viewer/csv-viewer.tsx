"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export type CsvTable = {
  fields: string[];
  rows: string[][];
};

export type CsvParser = (source: string | File) => Promise<CsvTable>;

export type CsvViewerProps = Omit<
  React.HTMLAttributes<HTMLElement>,
  "children"
> & {
  source?: string | File;
  table?: CsvTable;
  parser?: CsvParser;
  maxRows?: number;
  label?: string;
  emptyLabel?: React.ReactNode;
  loadingLabel?: React.ReactNode;
};

type Sort = { column: number; direction: "asc" | "desc" } | null;

/** Hold the loading state back so a fast result never flashes it. */
const LOADING_DELAY_MS = 120;

/** RFC 4180 fallback parser used when papaparse is not installed in the host bundle. */
function parseCsvText(input: string): CsvTable {
  const records: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim() !== "")) records.push(row);
      row = [];
    } else {
      field += ch;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell.trim() !== "")) records.push(row);
  }

  const [header = [], ...rows] = records;
  return { fields: header, rows };
}

async function parseDefaultCsv(source: string | File): Promise<CsvTable> {
  const text = source instanceof File ? await source.text() : source;
  return parseCsvText(text);
}

function compare(a: string, b: string) {
  const left = Number(a);
  const right = Number(b);

  if (!Number.isNaN(left) && !Number.isNaN(right) && a !== "" && b !== "") {
    return left - right;
  }

  return a.localeCompare(b);
}

export function CsvViewer({
  source,
  table,
  parser = parseDefaultCsv,
  maxRows = 200,
  label = "CSV contents",
  emptyLabel = "This file has no rows.",
  loadingLabel = "Reading the file…",
  className,
  ...rootProps
}: CsvViewerProps) {
  const [fetched, setFetched] = React.useState<CsvTable | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [sort, setSort] = React.useState<Sort>(null);

  const parsed = table ?? fetched;

  React.useEffect(() => {
    if (table || source == null) return;

    const controller = new AbortController();
    const spinner = window.setTimeout(() => setLoading(true), LOADING_DELAY_MS);

    void parser(source)
      .then((result) => {
        if (controller.signal.aborted) return;
        setFetched(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(cause instanceof Error ? cause.message : String(cause));
      })
      .finally(() => {
        window.clearTimeout(spinner);
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
      window.clearTimeout(spinner);
    };
  }, [source, table, parser]);

  const sorted = React.useMemo(() => {
    if (!parsed) return null;
    if (!sort) return parsed.rows;

    const factor = sort.direction === "asc" ? 1 : -1;

    return [...parsed.rows].sort(
      (a, b) => compare(a[sort.column] ?? "", b[sort.column] ?? "") * factor,
    );
  }, [parsed, sort]);

  const visible = sorted?.slice(0, maxRows) ?? [];
  const hidden = (sorted?.length ?? 0) - visible.length;

  if (error) {
    return (
      <section
        data-slot="csv-viewer"
        data-state="error"
        className={cn(
          "flex items-center gap-2 rounded-[var(--radius)] border border-border bg-card px-4 py-3 text-sm text-destructive",
          className,
        )}
        {...rootProps}
      >
        <TriangleAlert aria-hidden="true" size={15} className="shrink-0" />
        <p role="alert">{error}</p>
      </section>
    );
  }

  return (
    <section
      data-slot="csv-viewer"
      data-state={loading ? "loading" : "ready"}
      className={cn(
        "overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground",
        className,
      )}
      {...rootProps}
    >
      {loading && !parsed ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          {loadingLabel}
        </p>
      ) : null}

      {parsed && parsed.rows.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">{emptyLabel}</p>
      ) : null}

      {parsed && parsed.rows.length > 0 ? (
        <>
          <div className="max-h-[26rem] overflow-auto">
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">{label}</caption>
              <thead className="sticky top-0 z-10 bg-muted">
                <tr>
                  {parsed.fields.map((field, index) => {
                    const active = sort?.column === index;
                    const direction = active ? sort.direction : undefined;
                    const Icon = direction === "desc" ? ArrowDown : ArrowUp;

                    return (
                      <th
                        key={`${field}-${index}`}
                        scope="col"
                        aria-sort={
                          active
                            ? direction === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="border-b border-border p-0 text-left font-semibold"
                      >
                        <button
                          type="button"
                          className="flex min-h-11 w-full items-center gap-1.5 px-3 text-left transition-colors duration-150 hover:bg-background/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:-outline-offset-2 focus-visible:outline-none motion-reduce:transition-none"
                          onClick={() =>
                            setSort(
                              active && direction === "asc"
                                ? { column: index, direction: "desc" }
                                : { column: index, direction: "asc" },
                            )
                          }
                        >
                          <span className="truncate">{field}</span>
                          {active ? (
                            <Icon
                              aria-hidden="true"
                              size={13}
                              className="shrink-0 text-muted-foreground"
                            />
                          ) : null}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody>
                {visible.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="border-b border-border transition-colors duration-150 last:border-b-0 hover:bg-muted/40 motion-reduce:transition-none"
                  >
                    {parsed.fields.map((_, columnIndex) => (
                      <td
                        key={columnIndex}
                        className="max-w-[18rem] truncate px-3 py-2"
                      >
                        {row[columnIndex] ?? ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p
            data-slot="csv-viewer-summary"
            className="border-t border-border px-3 py-2 text-xs text-muted-foreground"
          >
            {hidden > 0
              ? `Showing ${visible.length} of ${sorted?.length} rows`
              : `${visible.length} ${visible.length === 1 ? "row" : "rows"}`}
          </p>
        </>
      ) : null}
    </section>
  );
}
