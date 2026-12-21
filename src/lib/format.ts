export function formatLAK(value: number | string | { toNumber(): number } | null | undefined): string {
  if (value === null || value === undefined) return "0 ກີບ";
  const num = typeof value === "object" && "toNumber" in value ? value.toNumber() : Number(value);
  if (Number.isNaN(num)) return "0 ກີບ";
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(num))} ກີບ`;
}

export function formatNumber(value: number | string | { toNumber(): number } | null | undefined): string {
  if (value === null || value === undefined) return "0";
  const num = typeof value === "object" && "toNumber" in value ? value.toNumber() : Number(value);
  if (Number.isNaN(num)) return "0";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(num));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "-";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "-";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${formatDate(d)} ${hh}:${mm}`;
}

export function toNumber(value: number | string | { toNumber(): number } | null | undefined): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "object" && "toNumber" in value) return value.toNumber();
  const n = Number(value);
  return Number.isNaN(n) ? 0 : n;
}
