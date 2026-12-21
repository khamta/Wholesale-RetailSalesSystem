"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireRole } from "@/lib/action";

const employeeSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  position: z.string().min(1),
  phone: z.string().min(1),
  address: z.string().optional().nullable(),
});

const updateEmployeeSchema = employeeSchema.extend({
  id: z.string().min(1),
});

const idSchema = z.object({ id: z.string().min(1) });

export const createEmployee = createAction(employeeSchema, async (input) => {
  const user = await requireRole("ADMIN");
  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.employee.create({
      data: {
        code: input.code.trim(),
        name: input.name.trim(),
        position: input.position.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || null,
      },
    });
    await logAudit(
      { userId: user.id, action: "CREATE", entity: "Employee", entityId: created.id, details: input },
      tx
    );
    return created;
  });
  revalidatePath("/employees");
  return record;
});

export const updateEmployee = createAction(updateEmployeeSchema, async (input) => {
  const user = await requireRole("ADMIN");
  const record = await prisma.$transaction(async (tx) => {
    const updated = await tx.employee.update({
      where: { id: input.id },
      data: {
        code: input.code.trim(),
        name: input.name.trim(),
        position: input.position.trim(),
        phone: input.phone.trim(),
        address: input.address?.trim() || null,
      },
    });
    await logAudit(
      { userId: user.id, action: "UPDATE", entity: "Employee", entityId: updated.id, details: input },
      tx
    );
    return updated;
  });
  revalidatePath("/employees");
  return record;
});

export const deleteEmployee = createAction(idSchema, async ({ id }) => {
  const user = await requireRole("ADMIN");
  await prisma.$transaction(async (tx) => {
    await tx.employee.delete({ where: { id } });
    await logAudit({ userId: user.id, action: "DELETE", entity: "Employee", entityId: id }, tx);
  });
  revalidatePath("/employees");
  return { id };
});
