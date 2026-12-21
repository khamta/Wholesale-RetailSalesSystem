import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/format";
import { PurchaseOrdersClient } from "./client";

export const dynamic = "force-dynamic";

export default async function PurchaseOrdersPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const [orders, suppliers, products] = await Promise.all([
    prisma.purchaseOrder.findMany({
      include: { supplier: { select: { name: true } }, _count: { select: { items: true } } },
      orderBy: { orderDate: "desc" },
      take: 50,
    }),
    prisma.supplier.findMany({ orderBy: { name: "asc" }, select: { id: true, code: true, name: true } }),
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, code: true, name: true, costPrice: true, unit: true },
    }),
  ]);

  return (
    <PurchaseOrdersClient
      orders={orders.map((o) => ({
        id: o.id,
        poNo: o.poNo,
        orderDate: o.orderDate.toISOString(),
        supplierName: o.supplier.name,
        status: o.status,
        totalAmount: toNumber(o.totalAmount),
        itemCount: o._count.items,
        note: o.note,
      }))}
      suppliers={suppliers}
      products={products.map((p) => ({ ...p, costPrice: toNumber(p.costPrice) }))}
    />
  );
}
