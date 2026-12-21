"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireRole } from "@/lib/action";

const createUserSchema = z.object({
  name: z.string().trim().min(1, "ກະລຸນາປ້ອນຊື່ຜູ້ໃຊ້"),
  email: z.string().trim().email("ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ"),
  password: z.string().min(6, "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ"),
  role: z.nativeEnum(Role),
  employeeId: z.string().optional().nullable(),
});

const updateUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "ກະລຸນາປ້ອນຊື່ຜູ້ໃຊ້"),
  email: z.string().trim().email("ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ"),
  role: z.nativeEnum(Role),
  employeeId: z.string().optional().nullable(),
  password: z.string().optional().nullable(),
});

const resetPasswordSchema = z.object({
  id: z.string().min(1),
  password: z.string().min(6, "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ"),
});

const idSchema = z.object({
  id: z.string().min(1),
});

export const createUser = createAction(createUserSchema, async (input) => {
  const actor = await requireRole("ADMIN");
  const normalizedEmail = input.email.toLowerCase();
  const employeeId = input.employeeId?.trim() || null;

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new Error("ອີເມວນີ້ຖືກໃຊ້ງານໃນລະບົບແລ້ວ");
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);

  const created = await prisma.$transaction(async (tx) => {
    if (employeeId) {
      const emp = await tx.employee.findUnique({ where: { id: employeeId } });
      if (!emp) {
        throw new Error("ບໍ່ພົບຂໍ້ມູນພະນັກງານທີ່ເລືອກ");
      }
      if (emp.userId) {
        throw new Error("ພະນັກງານຄົນນີ້ຖືກຜູກກັບບັນຊີຜູ້ໃຊ້ອື່ນແລ້ວ");
      }
    }

    const user = await tx.user.create({
      data: {
        name: input.name,
        email: normalizedEmail,
        password: hashedPassword,
        role: input.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (employeeId) {
      await tx.employee.update({
        where: { id: employeeId },
        data: { userId: user.id },
      });
    }

    await logAudit(
      {
        userId: actor.id,
        action: "CREATE",
        entity: "User",
        entityId: user.id,
        details: {
          name: user.name,
          email: user.email,
          role: user.role,
          employeeId,
        },
      },
      tx
    );

    return user;
  });

  revalidatePath("/users");
  revalidatePath("/employees");
  return created;
});

export const updateUser = createAction(updateUserSchema, async (input) => {
  const actor = await requireRole("ADMIN");
  const normalizedEmail = input.email.toLowerCase();
  const employeeId = input.employeeId?.trim() || null;
  const nextPassword = input.password?.trim() || "";

  if (nextPassword && nextPassword.length < 6) {
    throw new Error("ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ");
  }

  const existing = await prisma.user.findUnique({
    where: { id: input.id },
    include: { employee: { select: { id: true } } },
  });
  if (!existing) {
    throw new Error("ບໍ່ພົບບັນຊີຜູ້ໃຊ້ນີ້");
  }

  if (input.id === actor.id && input.role !== Role.ADMIN) {
    throw new Error("ບໍ່ສາມາດປ່ຽນສິດບັນຊີຂອງຕົນເອງອອກຈາກຜູ້ບໍລິຫານໄດ້");
  }

  if (existing.role === Role.ADMIN && input.role !== Role.ADMIN) {
    const adminCount = await prisma.user.count({ where: { role: Role.ADMIN } });
    if (adminCount <= 1) {
      throw new Error("ຕ້ອງມີຜູ້ບໍລິຫານຢ່າງໜ້ອຍ 1 ບັນຊີໃນລະບົບ");
    }
  }

  if (normalizedEmail !== existing.email) {
    const duplicate = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (duplicate) {
      throw new Error("ອີເມວນີ້ຖືກໃຊ້ງານໃນລະບົບແລ້ວ");
    }
  }

  const hashedPassword = nextPassword ? await bcrypt.hash(nextPassword, 10) : undefined;

  const updated = await prisma.$transaction(async (tx) => {
    if (employeeId && employeeId !== existing.employee?.id) {
      const targetEmp = await tx.employee.findUnique({ where: { id: employeeId } });
      if (!targetEmp) {
        throw new Error("ບໍ່ພົບຂໍ້ມູນພະນັກງານທີ່ເລືອກ");
      }
      if (targetEmp.userId && targetEmp.userId !== input.id) {
        throw new Error("ພະນັກງານຄົນນີ້ຖືກຜູກກັບບັນຊີຜູ້ໃຊ້ອື່ນແລ້ວ");
      }
    }

    // Unlink previous employee if changed or cleared
    if (existing.employee?.id && existing.employee.id !== employeeId) {
      await tx.employee.update({
        where: { id: existing.employee.id },
        data: { userId: null },
      });
    }

    const user = await tx.user.update({
      where: { id: input.id },
      data: {
        name: input.name,
        email: normalizedEmail,
        role: input.role,
        ...(hashedPassword ? { password: hashedPassword } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (employeeId && employeeId !== existing.employee?.id) {
      await tx.employee.update({
        where: { id: employeeId },
        data: { userId: user.id },
      });
    }

    await logAudit(
      {
        userId: actor.id,
        action: "UPDATE",
        entity: "User",
        entityId: user.id,
        details: {
          name: user.name,
          email: user.email,
          role: user.role,
          employeeId,
          passwordChanged: Boolean(hashedPassword),
        },
      },
      tx
    );

    return user;
  });

  revalidatePath("/users");
  revalidatePath("/employees");
  return updated;
});

export const resetUserPassword = createAction(resetPasswordSchema, async (input) => {
  const actor = await requireRole("ADMIN");

  const existing = await prisma.user.findUnique({ where: { id: input.id } });
  if (!existing) {
    throw new Error("ບໍ່ພົບບັນຊີຜູ້ໃຊ້ນີ້");
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: input.id },
      data: { password: hashedPassword },
    });
    await logAudit(
      {
        userId: actor.id,
        action: "RESET_PASSWORD",
        entity: "User",
        entityId: input.id,
        details: { email: existing.email },
      },
      tx
    );
  });

  revalidatePath("/users");
  return { id: input.id };
});

export const deleteUser = createAction(idSchema, async ({ id }) => {
  const actor = await requireRole("ADMIN");

  if (id === actor.id) {
    throw new Error("ບໍ່ສາມາດລຶບບັນຊີທີ່ກຳລັງເຂົ້າສູ່ລະບົບໄດ້");
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("ບໍ່ພົບບັນຊີຜູ້ໃຊ້ນີ້");
  }

  if (existing.role === Role.ADMIN) {
    const adminCount = await prisma.user.count({ where: { role: Role.ADMIN } });
    if (adminCount <= 1) {
      throw new Error("ບໍ່ສາມາດລຶບຜູ້ບໍລິຫານຄົນສຸດທ້າຍໃນລະບົບໄດ້");
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.delete({ where: { id } });
    await logAudit(
      {
        userId: actor.id,
        action: "DELETE",
        entity: "User",
        entityId: id,
        details: { email: existing.email, name: existing.name },
      },
      tx
    );
  });

  revalidatePath("/users");
  revalidatePath("/employees");
  return { id };
});
