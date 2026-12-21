import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/format";
import { SalesClient } from "./client";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const [sales, products, customers] = await Promise.all([
    prisma.sale.findMany({
      include: {
        customer: { select: { name: true } },
        employee: { select: { name: true } },
        _count: { select: { items: true } },
      },
      orderBy: { saleDate: "desc" },
      take: 50,
    }),
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        code: true,
        barcode: true,
        name: true,
        retailPrice: true,
        wholesalePrice: true,
        stock: true,
        unit: true,
      },
    }),
    prisma.customer.findMany({
      orderBy: { name: "asc" },
      select: { id: true, code: true, name: true },
    }),
  ]);

  return (
    <SalesClient
      sales={sales.map((s) => ({
        id: s.id,
        invoiceNo: s.invoiceNo,
        saleDate: s.saleDate.toISOString(),
        saleType: s.saleType,
        paymentStatus: s.paymentStatus,
        customerName: s.customer?.name ?? null,
        employeeName: s.employee?.name ?? null,
        totalAmount: toNumber(s.totalAmount),
        paidAmount: toNumber(s.paidAmount),
        debtAmount: toNumber(s.debtAmount),
        itemCount: s._count.items,
      }))}
      products={products.map((p) => ({
        ...p,
        retailPrice: toNumber(p.retailPrice),
        wholesalePrice: toNumber(p.wholesalePrice),
      }))}
      customers={customers}
    />
  );
}
