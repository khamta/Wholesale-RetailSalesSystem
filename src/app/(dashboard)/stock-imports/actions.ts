"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireRole } from "@/lib/action";
import { generateDocNo } from "@/lib/utils";

const importItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  unitCost: z.number().min(0),
});

const createImportSchema = z.object({
  purchaseOrderId: z.string().optional().nullable(),
  supplierId: z.string().min(1),
  note: z.string().optional().nullable(),
  items: z.array(importItemSchema).min(1),
});

export const createStockImport = createAction(createImportSchema, async (input) => {
  const user = await requireRole("ADMIN");
  const totalAmount = input.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

  const stockImport = await prisma.$transaction(async (tx) => {
    const count = await tx.stockImport.count();
    const importNo = generateDocNo("IMP", count + 1);

    const created = await tx.stockImport.create({
      data: {
        importNo,
        purchaseOrderId: input.purchaseOrderId || null,
        supplierId: input.supplierId,
        employeeId: user.employeeId || null,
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

    // Increase product stock and update latest costPrice
    for (const item of input.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { increment: item.quantity },
          costPrice: item.unitCost,
        },
      });
    }

    // Mark referenced PurchaseOrder as RECEIVED
    if (input.purchaseOrderId) {
      await tx.purchaseOrder.update({
        where: { id: input.purchaseOrderId },
        data: { status: "RECEIVED" },
      });
    }

    await logAudit(
      {
        userId: user.id,
        action: "IMPORT",
        entity: "StockImport",
        entityId: created.id,
        details: { importNo, purchaseOrderId: input.purchaseOrderId, totalAmount },
      },
      tx
    );

    return created;
  });

  revalidatePath("/stock-imports");
  revalidatePath("/purchase-orders");
  revalidatePath("/products");
  revalidatePath("/");
  return { id: stockImport.id, importNo: stockImport.importNo };
});
