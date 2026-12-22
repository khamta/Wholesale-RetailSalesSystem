"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Button, Card, Input } from "./primitives";

export interface Column<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  columns: Column<T>[];
  data: T[];
  total: number;
  page: number;
  totalPages: number;
  searchPlaceholder?: string;
  toolbar?: React.ReactNode;
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  total,
  page,
  totalPages,
  searchPlaceholder,
  toolbar,
}: DataTableProps<T>) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v) params.delete(k);
      else params.set(k, v);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: query.trim() || null, page: "1" });
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 px-3 py-3 sm:px-4">
        <form onSubmit={handleSearch} className="relative flex w-full sm:max-w-sm items-center gap-2">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder ?? t("common.search")}
            className="pl-9"
          />
          <Button type="submit" variant="secondary" size="sm" className="shrink-0">
            {t("common.filter")}
          </Button>
        </form>
        {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`whitespace-nowrap px-3 sm:px-4 py-3 ${col.className ?? ""}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-slate-400">
                  {t("common.noData")}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className={`px-3 sm:px-4 py-3 text-slate-700 ${col.className ?? ""}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200 bg-slate-50/50 px-3 sm:px-4 py-2.5 text-xs text-slate-600">
        <span>
          {t("common.total")}: <strong>{total}</strong> {t("common.items")}
        </span>
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => updateParams({ page: String(page - 1) })}
            className="px-2 sm:px-3"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("common.prev")}</span>
          </Button>
          <span className="px-1.5 sm:px-2 font-medium whitespace-nowrap">
            {t("common.pageOf")} {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => updateParams({ page: String(page + 1) })}
            className="px-2 sm:px-3"
          >
            <span className="hidden sm:inline">{t("common.next")}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
