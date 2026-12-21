import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginate, parseListParams } from "@/lib/pagination";
import { UsersClient } from "./client";

export const dynamic = "force-dynamic";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const params = parseListParams(await searchParams);
  const where = params.q
    ? {
        OR: [
          { name: { contains: params.q, mode: "insensitive" as const } },
          { email: { contains: params.q, mode: "insensitive" as const } },
          {
            employee: {
              is: {
                OR: [
                  { name: { contains: params.q, mode: "insensitive" as const } },
                  { code: { contains: params.q, mode: "insensitive" as const } },
                ],
              },
            },
          },
        ],
      }
    : {};

  const [rows, total, totalAll, adminCount, staffCount, employees] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        employee: {
          select: {
            id: true,
            code: true,
            name: true,
            position: true,
          },
        },
      },
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
    }),
    prisma.user.count({ where }),
    prisma.user.count(),
    prisma.user.count({ where: { role: Role.ADMIN } }),
    prisma.user.count({ where: { role: Role.USER } }),
    prisma.employee.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        position: true,
        userId: true,
      },
      orderBy: { code: "asc" },
    }),
  ]);

  const serializedRows = rows.map((u) => ({
    id: u.id,
    name: u.name ?? "",
    email: u.email,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
    employee: u.employee,
  }));

  const result = paginate(serializedRows, total, params.page, params.pageSize);

  return (
    <UsersClient
      initialData={result.items}
      employees={employees}
      currentUserId={session.user.id}
      stats={{
        total: totalAll,
        admins: adminCount,
        staff: staffCount,
      }}
      total={result.total}
      page={result.page}
      totalPages={result.totalPages}
    />
  );
}
