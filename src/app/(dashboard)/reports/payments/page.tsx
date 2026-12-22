import { prisma } from "@/lib/prisma";
import { formatDate, formatLAK, toNumber } from "@/lib/format";
import { getServerI18n } from "@/i18n/server";
import { ReportShell } from "@/components/reports/report-shell";

export const dynamic = "force-dynamic";

export default async function PaymentsReportPage() {
  const { t } = await getServerI18n();

  const [debtSales, payments] = await Promise.all([
    prisma.sale.findMany({
      where: { paymentStatus: { in: ["CREDIT", "PARTIAL"] }, debtAmount: { gt: 0 } },
      include: { customer: true },
      orderBy: { saleDate: "desc" },
    }),
    prisma.payment.findMany({
      include: { sale: true, customer: true },
      orderBy: { paymentDate: "desc" },
    }),
  ]);

  const totalDebt = debtSales.reduce((s, r) => s + toNumber(r.debtAmount), 0);
  const totalCollected = payments.reduce((s, r) => s + toNumber(r.amount), 0);

  return (
    <ReportShell title={t("nav.reportPayments")} subtitle="ສະຫຼຸບລາຍການລູກຄ້າຕິດໜີ້ ແລະ ປະຫວັດການຊຳລະເງິນ">
      <div className="space-y-6">
        <div>
          <h3 className="mb-2 text-xs font-bold text-slate-800">1. ລາຍການບິນຄ້າງຊຳລະ (ຕິດໜີ້)</h3>
          <table className="w-full min-w-[640px] print:min-w-0 border border-slate-300 text-left text-xs">
            <thead className="bg-slate-100 font-bold">
              <tr>
                <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
                <th className="border border-slate-300 px-2.5 py-2">ເລກທີໃບບິນ</th>
                <th className="border border-slate-300 px-2.5 py-2">ວັນທີຂາຍ</th>
                <th className="border border-slate-300 px-2.5 py-2">ລູກຄ້າ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ຍອດລວມ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ຊຳລະແລ້ວ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ຍອດຄ້າງຊຳລະ</th>
              </tr>
            </thead>
            <tbody>
              {debtSales.map((s, idx) => (
                <tr key={s.id}>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{s.invoiceNo}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{formatDate(s.saleDate)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{s.customer?.name ?? "-"}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(s.totalAmount)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(s.paidAmount)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-right font-bold tabular-nums">{formatLAK(s.debtAmount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 font-bold">
              <tr>
                <td colSpan={6} className="border border-slate-300 px-2.5 py-2 text-right">
                  ຍອດໜີ້ຄ້າງຊຳລະລວມ
                </td>
                <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatLAK(totalDebt)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-bold text-slate-800">2. ປະຫວັດການຮັບຊຳລະເງິນ</h3>
          <table className="w-full min-w-[640px] print:min-w-0 border border-slate-300 text-left text-xs">
            <thead className="bg-slate-100 font-bold">
              <tr>
                <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
                <th className="border border-slate-300 px-2.5 py-2">ເລກທີໃບຮັບເງິນ</th>
                <th className="border border-slate-300 px-2.5 py-2">ອ້າງອີງໃບບິນ</th>
                <th className="border border-slate-300 px-2.5 py-2">ວັນທີຊຳລະ</th>
                <th className="border border-slate-300 px-2.5 py-2">ລູກຄ້າ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-center">ຊ່ອງທາງ</th>
                <th className="border border-slate-300 px-2.5 py-2 text-right">ຈຳນວນເງິນ</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p, idx) => (
                <tr key={p.id}>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{p.receiptNo}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{p.sale.invoiceNo}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{formatDate(p.paymentDate)}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{p.customer?.name ?? "-"}</td>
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
                  ຍອດຮັບຊຳລະລວມທັງໝົດ
                </td>
                <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatLAK(totalCollected)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </ReportShell>
  );
}
