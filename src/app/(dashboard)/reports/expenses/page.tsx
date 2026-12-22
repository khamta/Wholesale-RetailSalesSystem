import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatLAK, toNumber } from "@/lib/format";
import { parseListParams } from "@/lib/pagination";
import { getServerI18n } from "@/i18n/server";
import { ReportShell } from "@/components/reports/report-shell";
import { DateRangeFilter } from "@/components/reports/date-range-filter";

export const dynamic = "force-dynamic";

export default async function ExpensesReportPage({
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
          importDate: {
            ...(params.from ? { gte: new Date(params.from) } : {}),
            ...(params.to ? { lte: new Date(`${params.to}T23:59:59.999Z`) } : {}),
          },
        }
      : {};

  const imports = await prisma.stockImport.findMany({
    where,
    include: { supplier: true, purchaseOrder: true, employee: true },
    orderBy: { importDate: "desc" },
  });

  const totalExpenses = imports.reduce((s, i) => s + toNumber(i.totalAmount), 0);

  return (
    <ReportShell
      title={t("nav.reportExpenses")}
      subtitle={
        params.from || params.to
          ? `ຊ່ວງວັນທີ: ${params.from ?? "..."} ຫາ ${params.to ?? "..."}`
          : "ສະຫຼຸບລາຍຈ່າຍຈາກການນຳເຂົ້າສິນຄ້າ"
      }
      filters={<DateRangeFilter />}
    >
      <table className="w-full min-w-[620px] print:min-w-0 border border-slate-300 text-left text-xs">
        <thead className="bg-slate-100 font-bold">
          <tr>
            <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
            <th className="border border-slate-300 px-2.5 py-2">ວັນທີນຳເຂົ້າ</th>
            <th className="border border-slate-300 px-2.5 py-2">ເລກທີໃບນຳເຂົ້າ</th>
            <th className="border border-slate-300 px-2.5 py-2">ອ້າງອີງໃບສັ່ງຊື້</th>
            <th className="border border-slate-300 px-2.5 py-2">ຜູ້ສະໜອງ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ຈຳນວນເງິນລາຍຈ່າຍ</th>
          </tr>
        </thead>
        <tbody>
          {imports.map((imp, idx) => (
            <tr key={imp.id}>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{formatDate(imp.importDate)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{imp.importNo}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{imp.purchaseOrder?.poNo ?? "-"}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{imp.supplier.name}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">
                {formatLAK(imp.totalAmount)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-bold">
          <tr>
            <td colSpan={5} className="border border-slate-300 px-2.5 py-2 text-right">
              ລາຍຈ່າຍລວມທັງໝົດ
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatLAK(totalExpenses)}</td>
          </tr>
        </tfoot>
      </table>
    </ReportShell>
  );
}
