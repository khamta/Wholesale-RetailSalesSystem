"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Printer } from "lucide-react";
import type { PaymentMethod, PaymentStatus } from "@prisma/client";
import { useI18n } from "@/i18n/client";
import { formatDateTime, formatLAK } from "@/lib/format";
import { Badge, Button, Card, Label, Modal, Select, Textarea } from "@/components/ui/primitives";
import { AmountInput } from "@/components/ui/amount-input";
import { receivePayment } from "./actions";

interface DebtSaleRow {
  id: string;
  invoiceNo: string;
  saleDate: string;
  customerName: string;
  totalAmount: number;
  paidAmount: number;
  debtAmount: number;
  paymentStatus: PaymentStatus;
}

interface PaymentRow {
  id: string;
  receiptNo: string;
  paymentDate: string;
  saleId: string;
  invoiceNo: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  note: string | null;
}

export function PaymentsClient({
  debtSales,
  payments,
}: {
  debtSales: DebtSaleRow[];
  payments: PaymentRow[];
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [selected, setSelected] = useState<DebtSaleRow | null>(null);
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openReceive = (sale: DebtSaleRow) => {
    setSelected(sale);
    setAmount(sale.debtAmount);
    setMethod("CASH");
    setNote("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError(null);
    const res = await receivePayment({
      saleId: selected.id,
      amount,
      method,
      note,
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSelected(null);
    router.refresh();
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <h1 className="text-lg sm:text-xl font-bold text-slate-900">{t("payments.title")}</h1>

      {/* Outstanding Credit Invoices */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 px-4 sm:px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">{t("payments.outstanding")}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 whitespace-nowrap">
              <tr>
                <th className="px-4 py-3">{t("sales.invoiceNo")}</th>
                <th className="px-4 py-3">{t("sales.date")}</th>
                <th className="px-4 py-3">{t("sales.customer")}</th>
                <th className="px-4 py-3 text-right">{t("common.total")}</th>
                <th className="px-4 py-3 text-right">{t("sales.paidAmount")}</th>
                <th className="px-4 py-3 text-right">{t("sales.debtAmount")}</th>
                <th className="px-4 py-3 text-right">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {debtSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    {t("common.noData")}
                  </td>
                </tr>
              ) : (
                debtSales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-semibold">{s.invoiceNo}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(s.saleDate)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{s.customerName}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatLAK(s.totalAmount)}</td>
                    <td className="px-4 py-3 text-right text-emerald-700 tabular-nums">{formatLAK(s.paidAmount)}</td>
                    <td className="px-4 py-3 text-right font-bold text-rose-700 tabular-nums">{formatLAK(s.debtAmount)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" onClick={() => openReceive(s)}>
                        <CreditCard className="h-3.5 w-3.5" />
                        {t("payments.receive")}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Payment History */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 px-4 sm:px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">{t("payments.history")}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 whitespace-nowrap">
              <tr>
                <th className="px-4 py-3">{t("payments.receiptNo")}</th>
                <th className="px-4 py-3">{t("sales.invoiceNo")}</th>
                <th className="px-4 py-3">{t("sales.date")}</th>
                <th className="px-4 py-3">{t("sales.customer")}</th>
                <th className="px-4 py-3">{t("payments.method")}</th>
                <th className="px-4 py-3 text-right">{t("payments.amount")}</th>
                <th className="px-4 py-3 text-right">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold">{p.receiptNo}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.invoiceNo}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(p.paymentDate)}</td>
                  <td className="px-4 py-3">{p.customerName}</td>
                  <td className="px-4 py-3">
                    <Badge variant={p.method === "CASH" ? "success" : "info"}>
                      {p.method === "CASH" ? t("payments.cash") : t("payments.transfer")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-700 tabular-nums">
                    {formatLAK(p.amount)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/reports/receipts/${p.saleId}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      {t("sales.printBill")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`${t("payments.receive")} — ${selected?.invoiceNo ?? ""}`}
      >
        {selected && (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <div className="rounded-lg bg-slate-50 p-3 text-xs space-y-1 border border-slate-200">
              <p>
                {t("sales.customer")}: <strong>{selected.customerName}</strong>
              </p>
              <p>
                {t("sales.debtAmount")}: <strong className="text-rose-700">{formatLAK(selected.debtAmount)}</strong>
              </p>
            </div>
            <div>
              <Label>{t("payments.amount")} *</Label>
              <AmountInput value={amount} onChange={setAmount} />
            </div>
            <div>
              <Label>{t("payments.method")}</Label>
              <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                <option value="CASH">{t("payments.cash")}</option>
                <option value="TRANSFER">{t("payments.transfer")}</option>
              </Select>
            </div>
            <div>
              <Label>{t("sales.note")}</Label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={saving || amount <= 0}>
                {saving ? t("common.saving") : t("common.save")}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
