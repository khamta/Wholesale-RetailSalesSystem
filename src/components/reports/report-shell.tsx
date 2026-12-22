"use client";

import { Printer } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/i18n/client";
import { formatDate } from "@/lib/format";
import { Button, Card } from "@/components/ui/primitives";

interface ReportShellProps {
  title: string;
  subtitle?: string;
  filters?: React.ReactNode;
  children: React.ReactNode;
}

export function ReportShell({ title, subtitle, filters, children }: ReportShellProps) {
  const { t } = useI18n();
  const today = formatDate(new Date());

  return (
    <div className="space-y-4">
      {/* Toolbar (hidden on print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>}
        </div>
        <Button onClick={() => window.print()} className="shrink-0">
          <Printer className="h-4 w-4" />
          {t("common.print")}
        </Button>
      </div>

      {filters && <Card className="no-print p-3 sm:p-4">{filters}</Card>}

      {/* Printable Official Lao Document */}
      <Card className="print-sheet p-4 sm:p-6 md:p-8">
        <div className="mb-5 sm:mb-6 text-center">
          <p className="text-xs sm:text-sm font-bold text-slate-900">{siteConfig.laoHeader.republic}</p>
          <p className="text-[11px] sm:text-xs font-medium text-slate-700">{siteConfig.laoHeader.motto}</p>
          <div className="mx-auto my-2 h-px w-40 sm:w-48 bg-slate-300" />
        </div>

        <div className="mb-5 sm:mb-6 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between print:flex-row text-xs text-slate-700">
          <div>
            <p className="text-sm font-bold text-slate-900">{siteConfig.store.nameLo}</p>
            <p>{siteConfig.store.addressLo}</p>
            <p>ໂທ: {siteConfig.store.phone}</p>
          </div>
          <div className="sm:text-right print:text-right">
            <p>
              {t("reports.signedDate")}: {today}
            </p>
          </div>
        </div>

        <div className="mb-5 sm:mb-6 text-center">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-slate-600">{subtitle}</p>}
        </div>

        <div className="overflow-x-auto print:overflow-visible -mx-1 px-1">{children}</div>

        {/* Official Lao Signature Block */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 print:grid-cols-2 text-center text-xs text-slate-800">
          <div>
            <p className="font-semibold">{t("reports.signer")}</p>
            <p className="mt-10 sm:mt-12 text-slate-400">................................................</p>
          </div>
          <div>
            <p>
              {t("reports.signedDate")}: {today}
            </p>
            <p className="mt-1 font-semibold">{t("reports.reporter")}</p>
            <p className="mt-8 sm:mt-10 text-slate-400">................................................</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
