import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginate, parseListParams } from "@/lib/pagination";
import { SuppliersClient } from "./client";

export const dynamic = "force-dynamic";

export default async function SuppliersPage({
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
          { code: { contains: params.q, mode: "insensitive" as const } },
          { name: { contains: params.q, mode: "insensitive" as const } },
          { phone: { contains: params.q, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [rows, total] = await Promise.all([
    prisma.supplier.findMany({
      where,
      orderBy: { code: "asc" },
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
    }),
    prisma.supplier.count({ where }),
  ]);

  const result = paginate(rows, total, params.page, params.pageSize);

  return (
    <SuppliersClient
      initialData={result.items}
      total={result.total}
      page={result.page}
      totalPages={result.totalPages}
    />
  );
}
