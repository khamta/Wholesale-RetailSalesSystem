import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/format";
import { PaymentsClient } from "./client";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const [debtSales, payments] = await Promise.all([
    prisma.sale.findMany({
      where: { paymentStatus: { in: ["CREDIT", "PARTIAL"] }, debtAmount: { gt: 0 } },
      include: { customer: { select: { name: true } } },
      orderBy: { saleDate: "desc" },
    }),
    prisma.payment.findMany({
      include: {
        sale: { select: { invoiceNo: true } },
        customer: { select: { name: true } },
      },
      orderBy: { paymentDate: "desc" },
      take: 50,
    }),
  ]);

  return (
    <PaymentsClient
      debtSales={debtSales.map((s) => ({
        id: s.id,
        invoiceNo: s.invoiceNo,
        saleDate: s.saleDate.toISOString(),
        customerName: s.customer?.name ?? "-",
        totalAmount: toNumber(s.totalAmount),
        paidAmount: toNumber(s.paidAmount),
        debtAmount: toNumber(s.debtAmount),
        paymentStatus: s.paymentStatus,
      }))}
      payments={payments.map((p) => ({
        id: p.id,
        receiptNo: p.receiptNo,
        paymentDate: p.paymentDate.toISOString(),
        saleId: p.saleId,
        invoiceNo: p.sale.invoiceNo,
        customerName: p.customer?.name ?? "-",
        amount: toNumber(p.amount),
        method: p.method,
        note: p.note,
      }))}
    />
  );
}
