"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireRole } from "@/lib/action";
import { generateDocNo } from "@/lib/utils";

const poItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  unitCost: z.number().min(0),
});

const createPoSchema = z.object({
  supplierId: z.string().min(1),
  note: z.string().optional().nullable(),
  items: z.array(poItemSchema).min(1),
});

const cancelPoSchema = z.object({ id: z.string().min(1) });

export const createPurchaseOrder = createAction(createPoSchema, async (input) => {
  const user = await requireRole("ADMIN");
  const totalAmount = input.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

  const po = await prisma.$transaction(async (tx) => {
    const count = await tx.purchaseOrder.count();
    const poNo = generateDocNo("PO", count + 1);

    const created = await tx.purchaseOrder.create({
      data: {
        poNo,
        supplierId: input.supplierId,
        employeeId: user.employeeId || null,
        status: "ORDERED",
        totalAmount,
        note: input.note?.trim() || null,
        items: {
          create: input.items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitCost: i.unitCost,
            subtotal: i.quantity * i.unitCost,
          })),
        },
      },
    });

    await logAudit(
      { userId: user.id, action: "CREATE", entity: "PurchaseOrder", entityId: created.id, details: { poNo, totalAmount } },
      tx
    );
    return created;
  });

  revalidatePath("/purchase-orders");
  revalidatePath("/stock-imports");
  return { id: po.id, poNo: po.poNo };
});

export const cancelPurchaseOrder = createAction(cancelPoSchema, async ({ id }) => {
  const user = await requireRole("ADMIN");
  await prisma.$transaction(async (tx) => {
    await tx.purchaseOrder.update({ where: { id }, data: { status: "CANCELLED" } });
    await logAudit({ userId: user.id, action: "CANCEL", entity: "PurchaseOrder", entityId: id }, tx);
  });
  revalidatePath("/purchase-orders");
  return { id };
});
