import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/format";
import { getServerI18n } from "@/i18n/server";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AuditLogsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const { t } = await getServerI18n();
  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-lg sm:text-xl font-bold text-slate-900">{t("nav.auditLogs")}</h1>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 whitespace-nowrap">
              <tr>
                <th className="px-4 py-3">ວັນເວລາ</th>
                <th className="px-4 py-3">ຜູ້ໃຊ້ງານ</th>
                <th className="px-4 py-3">ການກະທຳ</th>
                <th className="px-4 py-3">ຕາຕະລາງ / ໂມດູນ</th>
                <th className="px-4 py-3">ລະຫັດອ້າງອີງ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 text-xs text-slate-500">{formatDateTime(log.createdAt)}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">
                    {log.user?.name ?? log.user?.email ?? "System"}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge
                      variant={
                        log.action === "DELETE"
                          ? "danger"
                          : log.action === "UPDATE"
                          ? "warning"
                          : "info"
                      }
                    >
                      {log.action}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">{log.entity}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{log.entityId ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
