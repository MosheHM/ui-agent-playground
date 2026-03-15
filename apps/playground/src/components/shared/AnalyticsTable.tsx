"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface ColumnDef {
  key: string;
  label: string;
  type: "string" | "number" | "percent";
}

export interface AnalyticsTableProps {
  title: string;
  columns: ColumnDef[];
  rows: Record<string, string | number>[];
}

function formatCell(value: string | number, type: ColumnDef["type"]) {
  if (type === "number" && typeof value === "number") {
    return value >= 1_000_000
      ? `$${(value / 1_000_000).toFixed(2)}M`
      : value.toLocaleString();
  }
  if (type === "percent" && typeof value === "number") {
    const pos = value >= 0;
    return (
      <span className={cn("font-semibold", pos ? "text-green-400" : "text-red-400")}>
        {pos ? "+" : ""}
        {value.toFixed(1)}%
      </span>
    );
  }
  return String(value);
}

export function AnalyticsTable({ title, columns, rows }: AnalyticsTableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [filter, setFilter] = useState("");

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else { setSortKey(key); setSortAsc(true); }
  };

  const filtered = rows.filter((row) =>
    Object.values(row).some((v) =>
      String(v).toLowerCase().includes(filter.toLowerCase())
    )
  );

  const sorted = sortKey
    ? [...filtered].sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        if (typeof av === "number" && typeof bv === "number")
          return sortAsc ? av - bv : bv - av;
        return sortAsc
          ? String(av).localeCompare(String(bv))
          : String(bv).localeCompare(String(av));
      })
    : filtered;

  const exportCSV = () => {
    const header = columns.map((c) => c.label).join(",");
    const body = rows.map((r) => columns.map((c) => r[c.key]).join(",")).join("\n");
    const blob = new Blob([header + "\n" + body], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "data.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl bg-gray-900 border border-gray-700 overflow-hidden shadow-2xl w-full max-w-2xl">
      <div className="px-5 py-4 border-b border-gray-700 flex flex-wrap items-center gap-3 justify-between">
        <div>
          <h2 className="text-white font-semibold text-base">📊 {title}</h2>
          <p className="text-gray-400 text-xs mt-0.5">{rows.length} rows</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            className="bg-gray-800 border border-gray-600 text-gray-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="Filter…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button
            onClick={exportCSV}
            className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-1.5 transition-colors"
          >
            ↓ CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-800/60">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className="px-4 py-3 text-left text-gray-400 font-medium cursor-pointer hover:text-white select-none whitespace-nowrap"
                >
                  {col.label}
                  {sortKey === col.key ? (sortAsc ? " ↑" : " ↓") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {sorted.map((row, i) => (
              <tr key={i} className="hover:bg-gray-800/40 transition-colors">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-gray-200 whitespace-nowrap">
                    {formatCell(row[col.key], col.type)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
