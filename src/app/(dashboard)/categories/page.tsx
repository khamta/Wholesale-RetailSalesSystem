import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginate, parseListParams } from "@/lib/pagination";
import { CategoriesClient } from "./client";

export const dynamic = "force-dynamic";

export default async function CategoriesPage({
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
        ],
      }
    : {};

  const [rows, total] = await Promise.all([
    prisma.category.findMany({
      where,
      include: { _count: { select: { products: true } } },
      orderBy: { code: "asc" },
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
    }),
    prisma.category.count({ where }),
  ]);

  const mapped = rows.map((r) => ({
    id: r.id,
    code: r.code,
    name: r.name,
    productCount: r._count.products,
  }));

  const result = paginate(mapped, total, params.page, params.pageSize);

  return (
    <CategoriesClient
      initialData={result.items}
      total={result.total}
      page={result.page}
      totalPages={result.totalPages}
      role={session?.user?.role ?? "USER"}
    />
  );
}
