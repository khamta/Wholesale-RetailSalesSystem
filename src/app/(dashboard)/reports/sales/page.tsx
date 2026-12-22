import type { PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate, formatLAK, toNumber } from "@/lib/format";
import { parseListParams } from "@/lib/pagination";
import { getServerI18n } from "@/i18n/server";
import { ReportShell } from "@/components/reports/report-shell";
import { DateRangeFilter } from "@/components/reports/date-range-filter";

export const dynamic = "force-dynamic";

export default async function SalesReportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { t } = await getServerI18n();
  const params = parseListParams(await searchParams);

  const where: Record<string, unknown> = {};
  if (params.from || params.to) {
    where.saleDate = {
      ...(params.from ? { gte: new Date(params.from) } : {}),
      ...(params.to ? { lte: new Date(`${params.to}T23:59:59.999Z`) } : {}),
    };
  }
  if (params.status) {
    where.paymentStatus = params.status as PaymentStatus;
  }

  const sales = await prisma.sale.findMany({
    where,
    include: { customer: true, employee: true },
    orderBy: { saleDate: "desc" },
  });

  const grandTotal = sales.reduce((s, r) => s + toNumber(r.totalAmount), 0);
  const totalPaid = sales.reduce((s, r) => s + toNumber(r.paidAmount), 0);
  const totalDebt = sales.reduce((s, r) => s + toNumber(r.debtAmount), 0);

  return (
    <ReportShell
      title={t("nav.reportSales")}
      subtitle={
        params.from || params.to
          ? `ຊ່ວງວັນທີ: ${params.from ?? "..."} ຫາ ${params.to ?? "..."}`
          : `ຈຳນວນທັງໝົດ ${sales.length} ໃບບິນ`
      }
      filters={
        <DateRangeFilter
          statusOptions={[
            { value: "PAID", label: t("sales.statusPaid") },
            { value: "PARTIAL", label: t("sales.statusPartial") },
            { value: "CREDIT", label: t("sales.statusCredit") },
          ]}
        />
      }
    >
      <table className="w-full min-w-[680px] print:min-w-0 border border-slate-300 text-left text-xs">
        <thead className="bg-slate-100 font-bold text-slate-800">
          <tr>
            <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
            <th className="border border-slate-300 px-2.5 py-2">ເລກທີໃບບິນ</th>
            <th className="border border-slate-300 px-2.5 py-2">ວັນທີຂາຍ</th>
            <th className="border border-slate-300 px-2.5 py-2">ລູກຄ້າ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-center">ປະເພດ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ຍອດລວມ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ຊຳລະແລ້ວ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ຄ້າງຊຳລະ</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((s, idx) => (
            <tr key={s.id}>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{s.invoiceNo}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{formatDate(s.saleDate)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{s.customer?.name ?? t("sales.walkIn")}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                {s.saleType === "WHOLESALE" ? t("sales.wholesale") : t("sales.retail")}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(s.totalAmount)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(s.paidAmount)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(s.debtAmount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-bold">
          <tr>
            <td colSpan={5} className="border border-slate-300 px-2.5 py-2 text-right">
              ລວມທັງໝົດ
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatLAK(grandTotal)}</td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatLAK(totalPaid)}</td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatLAK(totalDebt)}</td>
          </tr>
        </tfoot>
      </table>
    </ReportShell>
  );
}
