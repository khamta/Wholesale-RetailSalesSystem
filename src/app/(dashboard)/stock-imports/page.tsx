import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/format";
import { StockImportsClient } from "./client";

export const dynamic = "force-dynamic";

export default async function StockImportsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const [imports, pendingPos, suppliers, products] = await Promise.all([
    prisma.stockImport.findMany({
      include: {
        purchaseOrder: { select: { poNo: true } },
        supplier: { select: { name: true } },
        _count: { select: { items: true } },
      },
      orderBy: { importDate: "desc" },
      take: 50,
    }),
    prisma.purchaseOrder.findMany({
      where: { status: "ORDERED" },
      include: {
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { orderDate: "desc" },
    }),
    prisma.supplier.findMany({ orderBy: { name: "asc" }, select: { id: true, code: true, name: true } }),
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, code: true, name: true, costPrice: true, unit: true },
    }),
  ]);

  return (
    <StockImportsClient
      imports={imports.map((i) => ({
        id: i.id,
        importNo: i.importNo,
        importDate: i.importDate.toISOString(),
        poNo: i.purchaseOrder?.poNo ?? null,
        supplierName: i.supplier.name,
        totalAmount: toNumber(i.totalAmount),
        itemCount: i._count.items,
      }))}
      pendingPos={pendingPos.map((po) => ({
        id: po.id,
        poNo: po.poNo,
        supplierId: po.supplierId,
        items: po.items.map((it) => ({
          productId: it.productId,
          productName: it.product.name,
          quantity: it.quantity,
          unitCost: toNumber(it.unitCost),
        })),
      }))}
      suppliers={suppliers}
      products={products.map((p) => ({ ...p, costPrice: toNumber(p.costPrice) }))}
    />
  );
}
