"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { Button, Input, Label, Select } from "@/components/ui/primitives";

export function DateRangeFilter({
  statusOptions,
}: {
  statusOptions?: Array<{ value: string; label: string }>;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [from, setFrom] = useState(searchParams.get("from") ?? "");
  const [to, setTo] = useState(searchParams.get("to") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (status) params.set("status", status);
    router.push(`${pathname}?${params.toString()}`);
  };

  const reset = () => {
    setFrom("");
    setTo("");
    setStatus("");
    router.push(pathname);
  };

  return (
    <form onSubmit={apply} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end">
      <div>
        <Label>{t("common.fromDate")}</Label>
        <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
      </div>
      <div>
        <Label>{t("common.toDate")}</Label>
        <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      {statusOptions && (
        <div className="sm:col-span-2 lg:min-w-[160px]">
          <Label>{t("sales.status")}</Label>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{t("common.all")}</option>
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      )}
      <div className="flex items-center gap-2 sm:col-span-2 lg:w-auto">
        <Button type="submit" size="sm" className="flex-1 lg:flex-none">
          {t("common.filter")}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={reset} className="flex-1 lg:flex-none">
          {t("common.reset")}
        </Button>
      </div>
    </form>
  );
}
