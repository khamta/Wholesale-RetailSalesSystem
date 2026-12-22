import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatLAK, toNumber } from "@/lib/format";
import { parseListParams } from "@/lib/pagination";
import { getServerI18n } from "@/i18n/server";
import { ReportShell } from "@/components/reports/report-shell";
import { DateRangeFilter } from "@/components/reports/date-range-filter";

export const dynamic = "force-dynamic";

export default async function IncomeReportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const { t } = await getServerI18n();
  const params = parseListParams(await searchParams);

  const where =
    params.from || params.to
      ? {
          paymentDate: {
            ...(params.from ? { gte: new Date(params.from) } : {}),
            ...(params.to ? { lte: new Date(`${params.to}T23:59:59.999Z`) } : {}),
          },
        }
      : {};

  const payments = await prisma.payment.findMany({
    where,
    include: { sale: true, customer: true },
    orderBy: { paymentDate: "desc" },
  });

  const totalIncome = payments.reduce((s, p) => s + toNumber(p.amount), 0);

  return (
    <ReportShell
      title={t("nav.reportIncome")}
      subtitle={
        params.from || params.to
          ? `ຊ່ວງວັນທີ: ${params.from ?? "..."} ຫາ ${params.to ?? "..."}`
          : "ສະຫຼຸບລາຍຮັບຈາກການຂາຍສົດ ແລະ ການຮັບຊຳລະໜີ້"
      }
      filters={<DateRangeFilter />}
    >
      <table className="w-full min-w-[660px] print:min-w-0 border border-slate-300 text-left text-xs">
        <thead className="bg-slate-100 font-bold">
          <tr>
            <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
            <th className="border border-slate-300 px-2.5 py-2">ວັນທີຮັບເງິນ</th>
            <th className="border border-slate-300 px-2.5 py-2">ເລກທີໃບຮັບເງິນ</th>
            <th className="border border-slate-300 px-2.5 py-2">ອ້າງອີງໃບບິນຂາຍ</th>
            <th className="border border-slate-300 px-2.5 py-2">ລູກຄ້າ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-center">ຊ່ອງທາງ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ຈຳນວນເງິນລາຍຮັບ</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p, idx) => (
            <tr key={p.id}>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{formatDate(p.paymentDate)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{p.receiptNo}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{p.sale.invoiceNo}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{p.customer?.name ?? t("sales.walkIn")}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                {p.method === "CASH" ? t("payments.cash") : t("payments.transfer")}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(p.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-bold">
          <tr>
            <td colSpan={6} className="border border-slate-300 px-2.5 py-2 text-right">
              ລາຍຮັບລວມທັງໝົດ
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatLAK(totalIncome)}</td>
          </tr>
        </tfoot>
      </table>
    </ReportShell>
  );
}
