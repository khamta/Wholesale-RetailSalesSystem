import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatLAK } from "@/lib/format";
import { getServerI18n } from "@/i18n/server";
import { ReportShell } from "@/components/reports/report-shell";

export const dynamic = "force-dynamic";

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { t } = await getServerI18n();

  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      customer: true,
      employee: true,
      items: { include: { product: true } },
      payments: { orderBy: { paymentDate: "asc" } },
    },
  });

  if (!sale) notFound();

  const statusLabel =
    sale.paymentStatus === "PAID"
      ? t("sales.statusPaid")
      : sale.paymentStatus === "PARTIAL"
      ? t("sales.statusPartial")
      : t("sales.statusCredit");

  return (
    <ReportShell
      title={`ໃບບິນຂາຍສິນຄ້າ / ຊຳລະເງິນ (${statusLabel})`}
      subtitle={`ເລກທີໃບບິນ: ${sale.invoiceNo} · ວັນທີ: ${formatDateTime(sale.saleDate)}`}
    >
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 sm:gap-4 rounded border border-slate-200 bg-slate-50 p-3 text-xs">
        <div className="space-y-1">
          <p>
            <strong>ລູກຄ້າ:</strong> {sale.customer?.name ?? t("sales.walkIn")}
          </p>
          {sale.customer?.phone && (
            <p>
              <strong>ເບີໂທ:</strong> {sale.customer.phone}
            </p>
          )}
          {sale.customer?.address && (
            <p>
              <strong>ທີ່ຢູ່:</strong> {sale.customer.address}
            </p>
          )}
        </div>
        <div className="space-y-1 sm:text-right print:text-right">
          <p>
            <strong>ປະເພດການຂາຍ:</strong>{" "}
            {sale.saleType === "WHOLESALE" ? t("sales.wholesale") : t("sales.retail")}
          </p>
          <p>
            <strong>ພະນັກງານຂາຍ:</strong> {sale.employee?.name ?? "-"}
          </p>
          <p>
            <strong>ສະຖານະ:</strong> {statusLabel}
          </p>
        </div>
      </div>

      <table className="w-full min-w-[540px] print:min-w-0 border border-slate-300 text-left text-xs">
        <thead className="bg-slate-100 font-bold">
          <tr>
            <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
            <th className="border border-slate-300 px-2.5 py-2">ລະຫັດສິນຄ້າ</th>
            <th className="border border-slate-300 px-2.5 py-2">ລາຍການສິນຄ້າ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-center">ຈຳນວນ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ລາຄາ/ໜ່ວຍ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ລວມເປັນເງິນ</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, idx) => (
            <tr key={item.id}>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{item.product.code}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{item.product.name}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                {item.quantity} {item.product.unit}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">
                {formatLAK(item.unitPrice)}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">
                {formatLAK(item.subtotal)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-bold">
          <tr>
            <td colSpan={5} className="border border-slate-300 px-2.5 py-2 text-right">
              ຍອດເງິນລວມທັງໝົດ
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">
              {formatLAK(sale.totalAmount)}
            </td>
          </tr>
          <tr>
            <td colSpan={5} className="border border-slate-300 px-2.5 py-2 text-right">
              ຊຳລະແລ້ວ
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">
              {formatLAK(sale.paidAmount)}
            </td>
          </tr>
          <tr>
            <td colSpan={5} className="border border-slate-300 px-2.5 py-2 text-right">
              ຍອດຄ້າງຊຳລະ (ຕິດໜີ້)
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">
              {formatLAK(sale.debtAmount)}
            </td>
          </tr>
        </tfoot>
      </table>

      {sale.payments.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-1.5 text-xs font-bold text-slate-800">ປະຫວັດການຊຳລະຂອງໃບບິນນີ້</h3>
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full min-w-[460px] print:min-w-0 border border-slate-300 text-left text-xs">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-300 px-2 py-1.5">ເລກທີໃບຮັບເງິນ</th>
                  <th className="border border-slate-300 px-2 py-1.5">ວັນທີຊຳລະ</th>
                  <th className="border border-slate-300 px-2 py-1.5">ຊ່ອງທາງ</th>
                  <th className="border border-slate-300 px-2 py-1.5 text-right">ຈຳນວນເງິນ</th>
                </tr>
              </thead>
              <tbody>
                {sale.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="border border-slate-300 px-2 py-1 font-mono">{p.receiptNo}</td>
                    <td className="border border-slate-300 px-2 py-1">{formatDateTime(p.paymentDate)}</td>
                    <td className="border border-slate-300 px-2 py-1">
                      {p.method === "CASH" ? t("payments.cash") : t("payments.transfer")}
                    </td>
                    <td className="border border-slate-300 px-2 py-1 text-right tabular-nums">
                      {formatLAK(p.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ReportShell>
  );
}
