"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireRole } from "@/lib/action";

const supplierSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  phone: z.string().min(1),
  address: z.string().optional().nullable(),
});

const updateSupplierSchema = supplierSchema.extend({ id: z.string().min(1) });
const idSchema = z.object({ id: z.string().min(1) });

export const createSupplier = createAction(supplierSchema, async (input) => {
  const user = await requireRole("ADMIN");
  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.supplier.create({
      data: {
        code: input.code.trim(),
        name: input.name.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || null,
      },
    });
    await logAudit(
      { userId: user.id, action: "CREATE", entity: "Supplier", entityId: created.id, details: input },
      tx
    );
    return created;
  });
  revalidatePath("/suppliers");
  return record;
});

export const updateSupplier = createAction(updateSupplierSchema, async (input) => {
  const user = await requireRole("ADMIN");
  const record = await prisma.$transaction(async (tx) => {
    const updated = await tx.supplier.update({
      where: { id: input.id },
      data: {
        code: input.code.trim(),
        name: input.name.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || null,
      },
    });
    await logAudit(
      { userId: user.id, action: "UPDATE", entity: "Supplier", entityId: updated.id, details: input },
      tx
    );
    return updated;
  });
  revalidatePath("/suppliers");
  return record;
});

export const deleteSupplier = createAction(idSchema, async ({ id }) => {
  const user = await requireRole("ADMIN");
  await prisma.$transaction(async (tx) => {
    await tx.supplier.delete({ where: { id } });
    await logAudit({ userId: user.id, action: "DELETE", entity: "Supplier", entityId: id }, tx);
  });
  revalidatePath("/suppliers");
  return { id };
});
