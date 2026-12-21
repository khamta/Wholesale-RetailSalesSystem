export interface ListParams {
  q: string;
  page: number;
  pageSize: number;
  sort?: string;
  order: "asc" | "desc";
  status?: string;
  from?: string;
  to?: string;
  categoryId?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function parseListParams(
  searchParams: Record<string, string | string[] | undefined>,
  defaults?: { pageSize?: number; sort?: string; order?: "asc" | "desc" }
): ListParams {
  const getStr = (key: string) => {
    const v = searchParams[key];
    return Array.isArray(v) ? v[0] ?? "" : v ?? "";
  };

  const page = Math.max(1, parseInt(getStr("page") || "1", 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, parseInt(getStr("pageSize") || String(defaults?.pageSize ?? 15), 10) || 15)
  );
  const order = getStr("order") === "asc" ? "asc" : defaults?.order ?? "desc";

  return {
    q: getStr("q").trim(),
    page,
    pageSize,
    sort: getStr("sort") || defaults?.sort,
    order,
    status: getStr("status") || undefined,
    from: getStr("from") || undefined,
    to: getStr("to") || undefined,
    categoryId: getStr("categoryId") || undefined,
  };
}

export function paginate<T>(items: T[], total: number, page: number, pageSize: number): PaginatedResult<T> {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    items,
    total,
    page: Math.min(page, totalPages),
    pageSize,
    totalPages,
  };
}
