import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerI18n } from "@/i18n/server";
import { ReportShell } from "@/components/reports/report-shell";

export const dynamic = "force-dynamic";

export default async function EmployeesReportPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const { t } = await getServerI18n();
  const employees = await prisma.employee.findMany({ orderBy: { code: "asc" } });

  return (
    <ReportShell title={t("nav.reportEmployees")} subtitle={`ຈຳນວນພະນັກງານທັງໝົດ ${employees.length} ຄົນ`}>
      <table className="w-full min-w-[600px] print:min-w-0 border border-slate-300 text-left text-xs">
        <thead className="bg-slate-100 font-bold text-slate-800">
          <tr>
            <th className="border border-slate-300 px-2.5 py-2 text-center w-10">ລ/ດ</th>
            <th className="border border-slate-300 px-2.5 py-2">ລະຫັດພະນັກງານ</th>
            <th className="border border-slate-300 px-2.5 py-2">ຊື່ ແລະ ນາມສະກຸນ</th>
            <th className="border border-slate-300 px-2.5 py-2">ຕຳແໜ່ງ</th>
            <th className="border border-slate-300 px-2.5 py-2">ເບີໂທລະສັບ</th>
            <th className="border border-slate-300 px-2.5 py-2">ທີ່ຢູ່</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((e, idx) => (
            <tr key={e.id}>
              <td className="border border-slate-300 px-2.5 py-1.5 text-center">{idx + 1}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{e.code}</td>
              <td className="border border-slate-300 px-2.5 py-1.5 font-medium">{e.name}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{e.position}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{e.phone}</td>
              <td className="border border-slate-300 px-2.5 py-1.5">{e.address ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ReportShell>
  );
}
