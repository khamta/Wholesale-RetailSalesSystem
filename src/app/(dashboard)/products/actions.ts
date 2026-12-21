"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireRole } from "@/lib/action";

const productSchema = z.object({
  code: z.string().min(1),
  barcode: z.string().optional().nullable(),
  name: z.string().min(1),
  categoryId: z.string().min(1),
  costPrice: z.number().min(0),
  wholesalePrice: z.number().min(0),
  retailPrice: z.number().min(0),
  stock: z.number().int().min(0),
  unit: z.string().min(1),
  description: z.string().optional().nullable(),
});

const updateProductSchema = productSchema.extend({ id: z.string().min(1) });
const idSchema = z.object({ id: z.string().min(1) });

export const createProduct = createAction(productSchema, async (input) => {
  const user = await requireRole("ADMIN");
  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        code: input.code.trim(),
        barcode: input.barcode?.trim() || null,
        name: input.name.trim(),
        categoryId: input.categoryId,
        costPrice: input.costPrice,
        wholesalePrice: input.wholesalePrice,
        retailPrice: input.retailPrice,
        stock: input.stock,
        unit: input.unit.trim(),
        description: input.description?.trim() || null,
      },
    });
    await logAudit(
      { userId: user.id, action: "CREATE", entity: "Product", entityId: created.id, details: input },
      tx
    );
    return created;
  });
  revalidatePath("/products");
  return record;
});

export const updateProduct = createAction(updateProductSchema, async (input) => {
  const user = await requireRole("ADMIN");
  const record = await prisma.$transaction(async (tx) => {
    const updated = await tx.product.update({
      where: { id: input.id },
      data: {
        code: input.code.trim(),
        barcode: input.barcode?.trim() || null,
        name: input.name.trim(),
        categoryId: input.categoryId,
        costPrice: input.costPrice,
        wholesalePrice: input.wholesalePrice,
        retailPrice: input.retailPrice,
        stock: input.stock,
        unit: input.unit.trim(),
        description: input.description?.trim() || null,
      },
    });
    await logAudit(
      { userId: user.id, action: "UPDATE", entity: "Product", entityId: updated.id, details: input },
      tx
    );
    return updated;
  });
  revalidatePath("/products");
  return record;
});

export const deleteProduct = createAction(idSchema, async ({ id }) => {
  const user = await requireRole("ADMIN");
  await prisma.$transaction(async (tx) => {
    await tx.product.delete({ where: { id } });
    await logAudit({ userId: user.id, action: "DELETE", entity: "Product", entityId: id }, tx);
  });
  revalidatePath("/products");
  return { id };
});
