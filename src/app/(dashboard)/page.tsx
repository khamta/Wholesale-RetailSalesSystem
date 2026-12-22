import Link from "next/link";
import { AlertTriangle, CreditCard, Package, ShoppingCart } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatLAK, toNumber } from "@/lib/format";
import { getServerI18n } from "@/i18n/server";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { t } = await getServerI18n();

  const [salesAgg, debtAgg, productCount, lowStockProducts, recentSales] = await Promise.all([
    prisma.sale.aggregate({ _sum: { totalAmount: true }, _count: true }),
    prisma.sale.aggregate({
      where: { paymentStatus: { in: ["CREDIT", "PARTIAL"] } },
      _sum: { debtAmount: true },
      _count: true,
    }),
    prisma.product.count(),
    prisma.product.findMany({
      where: { stock: { lte: 15 } },
      include: { category: true },
      orderBy: { stock: "asc" },
      take: 8,
    }),
    prisma.sale.findMany({
      include: { customer: true, employee: true },
      orderBy: { saleDate: "desc" },
      take: 8,
    }),
  ]);

  const kpis = [
    {
      label: t("dashboard.totalSales"),
      value: formatLAK(toNumber(salesAgg._sum.totalAmount)),
      sub: `${salesAgg._count} ໃບບິນ`,
      icon: ShoppingCart,
      color: "bg-teal-50 text-teal-700",
    },
    {
      label: t("dashboard.totalDebt"),
      value: formatLAK(toNumber(debtAgg._sum.debtAmount)),
      sub: `${debtAgg._count} ບິນຄ້າງຊຳລະ`,
      icon: CreditCard,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: t("dashboard.totalProducts"),
      value: String(productCount),
      sub: t("common.items"),
      icon: Package,
      color: "bg-sky-50 text-sky-700",
    },
    {
      label: t("dashboard.lowStock"),
      value: String(lowStockProducts.length),
      sub: "≤ 15",
      icon: AlertTriangle,
      color: "bg-rose-50 text-rose-700",
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{t("dashboard.title")}</h1>
        <p className="text-xs sm:text-sm text-slate-500">{t("app.subtitle")}</p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                  <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-bold text-slate-900 tabular-nums break-words">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{kpi.sub}</p>
                </div>
                <div className={`shrink-0 rounded-lg p-2 sm:p-2.5 ${kpi.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Recent Sales */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 sm:px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">{t("dashboard.recentSales")}</h2>
            <Link href="/sales" className="shrink-0 text-xs font-semibold text-teal-700 hover:underline">
              {t("nav.sales")} →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentSales.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-400">{t("common.noData")}</p>
            ) : (
              recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <Link
                      href={`/reports/receipts/${sale.id}`}
                      className="font-semibold text-teal-700 hover:underline"
                    >
                      {sale.invoiceNo}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {sale.customer?.name ?? t("sales.walkIn")} · {formatDateTime(sale.saleDate)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-slate-900 tabular-nums">
                      {formatLAK(toNumber(sale.totalAmount))}
                    </p>
                    <Badge
                      variant={
                        sale.paymentStatus === "PAID"
                          ? "success"
                          : sale.paymentStatus === "PARTIAL"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {sale.paymentStatus === "PAID"
                        ? t("sales.statusPaid")
                        : sale.paymentStatus === "PARTIAL"
                        ? t("sales.statusPartial")
                        : t("sales.statusCredit")}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Low Stock */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 sm:px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">{t("dashboard.lowStockList")}</h2>
            <Link href="/products" className="shrink-0 text-xs font-semibold text-teal-700 hover:underline">
              {t("nav.products")} →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {lowStockProducts.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-400">{t("common.noData")}</p>
            ) : (
              lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{p.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {p.code} · {p.category.name}
                    </p>
                  </div>
                  <Badge variant={p.stock <= 5 ? "danger" : "warning"} className="shrink-0">
                    {p.stock} {p.unit}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
