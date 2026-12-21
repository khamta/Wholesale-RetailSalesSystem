"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireRole } from "@/lib/action";

const categorySchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
});

const updateCategorySchema = categorySchema.extend({ id: z.string().min(1) });
const idSchema = z.object({ id: z.string().min(1) });

export const createCategory = createAction(categorySchema, async (input) => {
  const user = await requireRole("ADMIN");
  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.category.create({
      data: { code: input.code.trim(), name: input.name.trim() },
    });
    await logAudit(
      { userId: user.id, action: "CREATE", entity: "Category", entityId: created.id, details: input },
      tx
    );
    return created;
  });
  revalidatePath("/categories");
  return record;
});

export const updateCategory = createAction(updateCategorySchema, async (input) => {
  const user = await requireRole("ADMIN");
  const record = await prisma.$transaction(async (tx) => {
    const updated = await tx.category.update({
      where: { id: input.id },
      data: { code: input.code.trim(), name: input.name.trim() },
    });
    await logAudit(
      { userId: user.id, action: "UPDATE", entity: "Category", entityId: updated.id, details: input },
      tx
    );
    return updated;
  });
  revalidatePath("/categories");
  return record;
});

export const deleteCategory = createAction(idSchema, async ({ id }) => {
  const user = await requireRole("ADMIN");
  await prisma.$transaction(async (tx) => {
    await tx.category.delete({ where: { id } });
    await logAudit({ userId: user.id, action: "DELETE", entity: "Category", entityId: id }, tx);
  });
  revalidatePath("/categories");
  return { id };
});
