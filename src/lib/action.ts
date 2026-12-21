import type { Prisma, Role } from "@prisma/client";
import type { ZodSchema } from "zod";
import { auth } from "./auth";
import { prisma } from "./prisma";

export interface SessionUser {
  id: string;
  email?: string | null;
  name?: string | null;
  role: Role;
  employeeId?: string | null;
}

export type ActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("UNAUTHORIZED");
  }
  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role,
    employeeId: session.user.employeeId ?? null,
  };
}

export async function requireRole(allowed: Role | Role[]): Promise<SessionUser> {
  const user = await requireUser();
  const roles = Array.isArray(allowed) ? allowed : [allowed];
  if (!roles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export async function logAudit(
  entry: {
    userId?: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    details?: Prisma.InputJsonValue;
  },
  tx?: Prisma.TransactionClient
) {
  const client = tx ?? prisma;
  await client.auditLog.create({
    data: {
      userId: entry.userId ?? null,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId ?? null,
      details: entry.details,
    },
  });
}

export async function logAuditMany(
  entries: Array<{
    userId?: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    details?: Prisma.InputJsonValue;
  }>,
  tx?: Prisma.TransactionClient
) {
  if (entries.length === 0) return;
  const client = tx ?? prisma;
  await client.auditLog.createMany({
    data: entries.map((e) => ({
      userId: e.userId ?? null,
      action: e.action,
      entity: e.entity,
      entityId: e.entityId ?? null,
      details: e.details,
    })),
  });
}

export function createAction<TInput, TOutput>(
  schema: ZodSchema<TInput>,
  handler: (input: TInput) => Promise<TOutput>
): (rawInput: TInput) => Promise<ActionResult<TOutput>> {
  return async (rawInput: TInput): Promise<ActionResult<TOutput>> => {
    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ ກະລຸນາກວດສອບຄືນ",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    try {
      const data = await handler(parsed.data);
      return { ok: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : "ເກີດຂໍ້ຜິດພາດໃນລະບົບ";
      if (message === "UNAUTHORIZED") {
        return { ok: false, error: "ກະລຸນາເຂົ້າສູ່ລະບົບກ່ອນດຳເນີນການ" };
      }
      if (message === "FORBIDDEN") {
        return { ok: false, error: "ທ່ານບໍ່ມີສິດດຳເນີນການນີ້" };
      }
      return { ok: false, error: message };
    }
  };
}
