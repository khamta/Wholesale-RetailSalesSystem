import { redirect } from "next/navigation";
import type { POStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatLAK, toNumber } from "@/lib/format";
import { parseListParams } from "@/lib/pagination";
import { getServerI18n } from "@/i18n/server";
import { ReportShell } from "@/components/reports/report-shell";
import { DateRangeFilter } from "@/components/reports/date-range-filter";

export const dynamic = "force-dynamic";

export default async function PurchaseOrdersReportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const { t } = await getServerI18n();
  const params = parseListParams(await searchParams);

  const where: Record<string, unknown> = {};
  if (params.from || params.to) {
    where.orderDate = {
      ...(params.from ? { gte: new Date(params.from) } : {}),
      ...(params.to ? { lte: new Date(`${params.to}T23:59:59.999Z`) } : {}),
    };
  }
  if (params.status) where.status = params.status as POStatus;

  const orders = await prisma.purchaseOrder.findMany({
    where,
    include: { supplier: true, employee: true },
    orderBy: { orderDate: "desc" },
  });

  const totalAmount = orders.reduce((s, o) => s + toNumber(o.totalAmount), 0);

  return (
    <ReportShell
      title={t("nav.reportPurchaseOrders")}
      subtitle={`ຈຳນວນທັງໝົດ ${orders.length} ໃບສັ່ງຊື້`}
      filters={
        <DateRangeFilter
          statusOptions={[
            { value: "ORDERED", label: t("po.statusOrdered") },
            { value: "RECEIVED", label: t("po.statusReceived") },
            { value: "CANCELLED", label: t("po.statusCancelled") },
          ]}
        />
      }
    >
      <table className="w-full min-w-[640px] print:min-w-0 border border-slate-300 text-left text-xs">
        <thead className="bg-slate-100 font-bold">
          <tr>
            <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
            <th className="border border-slate-300 px-2.5 py-2">ເລກທີໃບສັ່ງຊື້</th>
            <th className="border border-slate-300 px-2.5 py-2">ວັນທີສັ່ງຊື້</th>
            <th className="border border-slate-300 px-2.5 py-2">ຜູ້ສະໜອງ</th>
            <th className="border border-slate-300 px-2.5 py-2">ຜູ້ສັ່ງຊື້</th>
            <th className="border border-slate-300 px-2.5 py-2 text-center">ສະຖານະ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ຍອດລວມ</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o, idx) => (
            <tr key={o.id}>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{o.poNo}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{formatDate(o.orderDate)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{o.supplier.name}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{o.employee?.name ?? "-"}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                {o.status === "RECEIVED"
                  ? t("po.statusReceived")
                  : o.status === "ORDERED"
                  ? t("po.statusOrdered")
                  : t("po.statusCancelled")}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">
                {formatLAK(o.totalAmount)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-bold">
          <tr>
            <td colSpan={6} className="border border-slate-300 px-2.5 py-2 text-right">
              ຍອດສັ່ງຊື້ລວມທັງໝົດ
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatLAK(totalAmount)}</td>
          </tr>
        </tfoot>
      </table>
    </ReportShell>
  );
}
