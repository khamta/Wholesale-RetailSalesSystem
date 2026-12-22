import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatLAK, toNumber } from "@/lib/format";
import { getServerI18n } from "@/i18n/server";
import { ReportShell } from "@/components/reports/report-shell";

export const dynamic = "force-dynamic";

export default async function ProductsReportPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const { t } = await getServerI18n();
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { code: "asc" },
  });

  const totalStockValue = products.reduce(
    (sum, p) => sum + p.stock * toNumber(p.costPrice),
    0
  );

  return (
    <ReportShell title={t("nav.reportProducts")} subtitle={`ຈຳນວນສິນຄ້າທັງໝົດ ${products.length} ລາຍການ`}>
      <table className="w-full min-w-[740px] print:min-w-0 border border-slate-300 text-left text-xs">
        <thead className="bg-slate-100 font-bold text-slate-800">
          <tr>
            <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
            <th className="border border-slate-300 px-2.5 py-2">ລະຫັດ</th>
            <th className="border border-slate-300 px-2.5 py-2">ຊື່ສິນຄ້າ</th>
            <th className="border border-slate-300 px-2.5 py-2">ປະເພດ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ລາຄາທຶນ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ລາຄາສົ່ງ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ລາຄາຍ່ອຍ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-center">ຄົງເຫຼືອ</th>
            <th className="border border-slate-300 px-2.5 py-2 text-right">ມູນຄ່າສະຕັອກ</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p, idx) => (
            <tr key={p.id}>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{p.code}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{p.name}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{p.category.name}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(p.costPrice)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(p.wholesalePrice)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right tabular-nums">{formatLAK(p.retailPrice)}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                {p.stock} {p.unit}
              </td>
              <td className="border border-slate-300 px-2.5 py-1.5 text-right font-medium tabular-nums">
                {formatLAK(p.stock * toNumber(p.costPrice))}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 font-bold">
          <tr>
            <td colSpan={8} className="border border-slate-300 px-2.5 py-2 text-right">
              ມູນຄ່າສິນຄ້າຄົງເຫຼືອລວມທັງໝົດ
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-right tabular-nums">
              {formatLAK(totalStockValue)}
            </td>
          </tr>
        </tfoot>
      </table>
    </ReportShell>
  );
}
