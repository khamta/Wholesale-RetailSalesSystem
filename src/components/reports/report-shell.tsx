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
        <div>
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          {t("common.print")}
        </Button>
      </div>

      {filters && <Card className="no-print p-4">{filters}</Card>}

      {/* Printable Official Lao Document */}
      <Card className="print-sheet p-8">
        <div className="mb-6 text-center">
          <p className="text-sm font-bold text-slate-900">{siteConfig.laoHeader.republic}</p>
          <p className="text-xs font-medium text-slate-700">{siteConfig.laoHeader.motto}</p>
          <div className="mx-auto my-2 h-px w-48 bg-slate-300" />
        </div>

        <div className="mb-6 flex items-start justify-between text-xs text-slate-700">
          <div>
            <p className="text-sm font-bold text-slate-900">{siteConfig.store.nameLo}</p>
            <p>{siteConfig.store.addressLo}</p>
            <p>ໂທ: {siteConfig.store.phone}</p>
          </div>
          <div className="text-right">
            <p>
              {t("reports.signedDate")}: {today}
            </p>
          </div>
        </div>

        <div className="mb-6 text-center">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-slate-600">{subtitle}</p>}
        </div>

        <div>{children}</div>

        {/* Official Lao Signature Block */}
        <div className="mt-12 grid grid-cols-2 gap-8 text-center text-xs text-slate-800">
          <div>
            <p className="font-semibold">{t("reports.signer")}</p>
            <p className="mt-12 text-slate-400">................................................</p>
          </div>
          <div>
            <p>
              {t("reports.signedDate")}: {today}
            </p>
            <p className="mt-1 font-semibold">{t("reports.reporter")}</p>
            <p className="mt-10 text-slate-400">................................................</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
