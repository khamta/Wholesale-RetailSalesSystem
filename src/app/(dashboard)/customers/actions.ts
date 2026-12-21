"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireRole, requireUser } from "@/lib/action";

const customerSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  phone: z.string().min(1),
  address: z.string().optional().nullable(),
});

const updateCustomerSchema = customerSchema.extend({ id: z.string().min(1) });
const idSchema = z.object({ id: z.string().min(1) });

export const createCustomer = createAction(customerSchema, async (input) => {
  const user = await requireUser();
  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.customer.create({
      data: {
        code: input.code.trim(),
        name: input.name.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || null,
      },
    });
    await logAudit(
      { userId: user.id, action: "CREATE", entity: "Customer", entityId: created.id, details: input },
      tx
    );
    return created;
  });
  revalidatePath("/customers");
  return record;
});

export const updateCustomer = createAction(updateCustomerSchema, async (input) => {
  const user = await requireUser();
  const record = await prisma.$transaction(async (tx) => {
    const updated = await tx.customer.update({
      where: { id: input.id },
      data: {
        code: input.code.trim(),
        name: input.name.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || null,
      },
    });
    await logAudit(
      { userId: user.id, action: "UPDATE", entity: "Customer", entityId: updated.id, details: input },
      tx
    );
    return updated;
  });
  revalidatePath("/customers");
  return record;
});

export const deleteCustomer = createAction(idSchema, async ({ id }) => {
  const user = await requireRole("ADMIN");
  await prisma.$transaction(async (tx) => {
    await tx.customer.delete({ where: { id } });
    await logAudit({ userId: user.id, action: "DELETE", entity: "Customer", entityId: id }, tx);
  });
  revalidatePath("/customers");
  return { id };
});
