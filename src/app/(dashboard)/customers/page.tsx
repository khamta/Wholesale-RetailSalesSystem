import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginate, parseListParams } from "@/lib/pagination";
import { CustomersClient } from "./client";

export const dynamic = "force-dynamic";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();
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
    prisma.customer.findMany({
      where,
      orderBy: { code: "asc" },
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
    }),
    prisma.customer.count({ where }),
  ]);

  const result = paginate(rows, total, params.page, params.pageSize);

  return (
    <CustomersClient
      initialData={result.items}
      total={result.total}
      page={result.page}
      totalPages={result.totalPages}
      role={session?.user?.role ?? "USER"}
    />
  );
}
