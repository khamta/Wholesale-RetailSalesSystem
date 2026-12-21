import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginate, parseListParams } from "@/lib/pagination";
import { toNumber } from "@/lib/format";
import { ProductsClient } from "./client";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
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
          { barcode: { contains: params.q, mode: "insensitive" as const } },
          { name: { contains: params.q, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [rows, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { code: "asc" },
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const mapped = rows.map((r) => ({
    id: r.id,
    code: r.code,
    barcode: r.barcode,
    name: r.name,
    categoryId: r.categoryId,
    categoryName: r.category.name,
    costPrice: toNumber(r.costPrice),
    wholesalePrice: toNumber(r.wholesalePrice),
    retailPrice: toNumber(r.retailPrice),
    stock: r.stock,
    unit: r.unit,
    description: r.description,
  }));

  const result = paginate(mapped, total, params.page, params.pageSize);

  return (
    <ProductsClient
      initialData={result.items}
      categories={categories}
      total={result.total}
      page={result.page}
      totalPages={result.totalPages}
      role={session?.user?.role ?? "USER"}
    />
  );
}
