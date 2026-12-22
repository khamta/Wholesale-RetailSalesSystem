"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Printer, Trash2 } from "lucide-react";
import type { PaymentMethod, PaymentStatus, SaleType } from "@prisma/client";
import { useI18n } from "@/i18n/client";
import { formatDateTime, formatLAK } from "@/lib/format";
import { Badge, Button, Card, Input, Label, Modal, Select, Textarea } from "@/components/ui/primitives";
import { AmountInput } from "@/components/ui/amount-input";
import { createSale } from "./actions";

export interface SaleRow {
  id: string;
  invoiceNo: string;
  saleDate: string;
  saleType: SaleType;
  paymentStatus: PaymentStatus;
  customerName: string | null;
  employeeName: string | null;
  totalAmount: number;
  paidAmount: number;
  debtAmount: number;
  itemCount: number;
}

interface ProductOption {
  id: string;
  code: string;
  barcode: string | null;
  name: string;
  retailPrice: number;
  wholesalePrice: number;
  stock: number;
  unit: string;
}

interface CartItem {
  productId: string;
  name: string;
  unit: string;
  maxStock: number;
  quantity: number;
  unitPrice: number;
}

export function SalesClient({
  sales,
  products,
  customers,
}: {
  sales: SaleRow[];
  products: ProductOption[];
  customers: Array<{ id: string; code: string; name: string }>;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [saleType, setSaleType] = useState<SaleType>("RETAIL");
  const [customerId, setCustomerId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? "");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paidAmount, setPaidAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const totalAmount = cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const debtAmount = Math.max(0, totalAmount - paidAmount);

  const handleSaleTypeChange = (nextType: SaleType) => {
    setSaleType(nextType);
    // Recalculate cart unit prices for the chosen sale type
    setCart((prev) =>
      prev.map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return item;
        return {
          ...item,
          unitPrice: nextType === "WHOLESALE" ? prod.wholesalePrice : prod.retailPrice,
        };
      })
    );
  };

  const addToCart = () => {
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod || prod.stock <= 0) return;

    const unitPrice = saleType === "WHOLESALE" ? prod.wholesalePrice : prod.retailPrice;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      const next = existing
        ? prev.map((i) =>
            i.productId === prod.id
              ? { ...i, quantity: Math.min(i.maxStock, i.quantity + 1) }
              : i
          )
        : [
            ...prev,
            {
              productId: prod.id,
              name: prod.name,
              unit: prod.unit,
              maxStock: prod.stock,
              quantity: 1,
              unitPrice,
            },
          ];
      const nextTotal = next.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
      setPaidAmount(nextTotal);
      return next;
    });
  };

  const updateQty = (productId: string, qty: number) => {
    setCart((prev) => {
      const next = prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.max(1, Math.min(i.maxStock, qty)) }
          : i
      );
      setPaidAmount(next.reduce((s, i) => s + i.quantity * i.unitPrice, 0));
      return next;
    });
  };

  const removeItem = (productId: string) => {
    setCart((prev) => {
      const next = prev.filter((i) => i.productId !== productId);
      setPaidAmount(next.reduce((s, i) => s + i.quantity * i.unitPrice, 0));
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setError("ກະລຸນາເພີ່ມສິນຄ້າຢ່າງໜ້ອຍ 1 ລາຍການ");
      return;
    }
    setError(null);
    setSaving(true);
    const res = await createSale({
      saleType,
      customerId: customerId || null,
      paidAmount,
      paymentMethod,
      note,
      items: cart.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    });
    setSaving(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setCart([]);
    setPaidAmount(0);
    setNote("");
    setModalOpen(false);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold text-slate-900">{t("sales.title")}</h1>
        <Button
          onClick={() => {
            setError(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          {t("sales.newSale")}
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 whitespace-nowrap">
              <tr>
                <th className="px-4 py-3">{t("sales.invoiceNo")}</th>
                <th className="px-4 py-3">{t("sales.date")}</th>
                <th className="px-4 py-3">{t("sales.customer")}</th>
                <th className="px-4 py-3">{t("sales.saleType")}</th>
                <th className="px-4 py-3 text-right">{t("common.total")}</th>
                <th className="px-4 py-3 text-right">{t("sales.paidAmount")}</th>
                <th className="px-4 py-3 text-right">{t("sales.debtAmount")}</th>
                <th className="px-4 py-3 text-center">{t("sales.status")}</th>
                <th className="px-4 py-3 text-right">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                    {t("common.noData")}
                  </td>
                </tr>
              ) : (
                sales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-semibold text-slate-900">{s.invoiceNo}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(s.saleDate)}</td>
                    <td className="px-4 py-3">{s.customerName ?? t("sales.walkIn")}</td>
                    <td className="px-4 py-3">
                      <Badge variant={s.saleType === "WHOLESALE" ? "info" : "default"}>
                        {s.saleType === "WHOLESALE" ? t("sales.wholesale") : t("sales.retail")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatLAK(s.totalAmount)}</td>
                    <td className="px-4 py-3 text-right text-emerald-700 tabular-nums">{formatLAK(s.paidAmount)}</td>
                    <td className="px-4 py-3 text-right text-rose-700 tabular-nums">{formatLAK(s.debtAmount)}</td>
                    <td className="px-4 py-3 text-center">
                      <Badge
                        variant={
                          s.paymentStatus === "PAID"
                            ? "success"
                            : s.paymentStatus === "PARTIAL"
                            ? "warning"
                            : "danger"
                        }
                      >
                        {s.paymentStatus === "PAID"
                          ? t("sales.statusPaid")
                          : s.paymentStatus === "PARTIAL"
                          ? t("sales.statusPartial")
                          : t("sales.statusCredit")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/reports/receipts/${s.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        {t("sales.printBill")}
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t("sales.newSale")} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>{t("sales.saleType")}</Label>
              <Select value={saleType} onChange={(e) => handleSaleTypeChange(e.target.value as SaleType)}>
                <option value="RETAIL">{t("sales.retail")}</option>
                <option value="WHOLESALE">{t("sales.wholesale")}</option>
              </Select>
            </div>
            <div>
              <Label>{t("sales.customer")}</Label>
              <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">{t("sales.walkIn")}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-2">
            <div className="min-w-0 flex-1">
              <Label>{t("sales.addItem")}</Label>
              <Select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                    {p.code} — {p.name} ({t("products.stock")}: {p.stock} {p.unit}) —{" "}
                    {formatLAK(saleType === "WHOLESALE" ? p.wholesalePrice : p.retailPrice)}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="button" variant="secondary" onClick={addToCart} className="w-full sm:w-auto shrink-0">
              <Plus className="h-4 w-4" />
              {t("common.add")}
            </Button>
          </div>

          <div className="rounded-lg border border-slate-200 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3 py-2">{t("products.name")}</th>
                  <th className="px-3 py-2 w-24 text-center">{t("sales.quantity")}</th>
                  <th className="px-3 py-2 text-right">{t("sales.unitPrice")}</th>
                  <th className="px-3 py-2 text-right">{t("sales.subtotal")}</th>
                  <th className="px-3 py-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                      {t("common.noData")}
                    </td>
                  </tr>
                ) : (
                  cart.map((item) => (
                    <tr key={item.productId}>
                      <td className="px-3 py-2 font-medium text-slate-900">{item.name}</td>
                      <td className="px-3 py-2">
                        <Input
                          type="number"
                          min={1}
                          max={item.maxStock}
                          value={item.quantity}
                          onChange={(e) => updateQty(item.productId, parseInt(e.target.value || "1", 10) || 1)}
                          className="h-7 text-center"
                        />
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatLAK(item.unitPrice)}</td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums">
                        {formatLAK(item.quantity * item.unitPrice)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 border border-slate-200">
            <div>
              <p className="text-xs text-slate-500">{t("common.total")}</p>
              <p className="text-lg font-bold text-slate-900 tabular-nums">{formatLAK(totalAmount)}</p>
            </div>
            <div>
              <Label>{t("sales.paidAmount")}</Label>
              <AmountInput value={paidAmount} onChange={setPaidAmount} />
            </div>
            <div>
              <Label>{t("payments.method")}</Label>
              <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
                <option value="CASH">{t("payments.cash")}</option>
                <option value="TRANSFER">{t("payments.transfer")}</option>
              </Select>
            </div>
          </div>

          {debtAmount > 0 && (
            <div className="flex items-center justify-between rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
              <span>{t("sales.debtAmount")}</span>
              <strong className="text-sm tabular-nums">{formatLAK(debtAmount)}</strong>
            </div>
          )}

          <div>
            <Label>{t("sales.note")}</Label>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving || cart.length === 0}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
