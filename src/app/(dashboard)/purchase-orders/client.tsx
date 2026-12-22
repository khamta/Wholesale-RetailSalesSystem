"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, XCircle } from "lucide-react";
import type { POStatus } from "@prisma/client";
import { useI18n } from "@/i18n/client";
import { formatDateTime, formatLAK } from "@/lib/format";
import { Badge, Button, Card, Input, Label, Modal, Select, Textarea } from "@/components/ui/primitives";
import { AmountInput } from "@/components/ui/amount-input";
import { cancelPurchaseOrder, createPurchaseOrder } from "./actions";

interface PoRow {
  id: string;
  poNo: string;
  orderDate: string;
  supplierName: string;
  status: POStatus;
  totalAmount: number;
  itemCount: number;
  note: string | null;
}

interface ProductOption {
  id: string;
  code: string;
  name: string;
  costPrice: number;
  unit: string;
}

export function PurchaseOrdersClient({
  orders,
  suppliers,
  products,
}: {
  orders: PoRow[];
  suppliers: Array<{ id: string; code: string; name: string }>;
  products: ProductOption[];
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? "");
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? "");
  const [items, setItems] = useState<Array<{ productId: string; name: string; quantity: number; unitCost: number }>>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const totalAmount = items.reduce((s, i) => s + i.quantity * i.unitCost, 0);

  const addItem = () => {
    const p = products.find((x) => x.id === selectedProductId);
    if (!p) return;
    setItems((prev) => {
      if (prev.some((i) => i.productId === p.id)) {
        return prev.map((i) => (i.productId === p.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { productId: p.id, name: p.name, quantity: 10, unitCost: p.costPrice }];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSaving(true);
    setError(null);
    const res = await createPurchaseOrder({
      supplierId,
      note,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, unitCost: i.unitCost })),
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setItems([]);
    setNote("");
    setModalOpen(false);
    router.refresh();
  };

  const handleCancel = async (id: string) => {
    await cancelPurchaseOrder({ id });
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold text-slate-900">{t("po.title")}</h1>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          {t("po.new")}
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 whitespace-nowrap">
              <tr>
                <th className="px-4 py-3">{t("po.poNo")}</th>
                <th className="px-4 py-3">{t("po.date")}</th>
                <th className="px-4 py-3">{t("po.supplier")}</th>
                <th className="px-4 py-3 text-center">{t("common.items")}</th>
                <th className="px-4 py-3 text-right">{t("common.total")}</th>
                <th className="px-4 py-3 text-center">{t("sales.status")}</th>
                <th className="px-4 py-3 text-right">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-slate-900">{o.poNo}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(o.orderDate)}</td>
                  <td className="px-4 py-3 font-medium">{o.supplierName}</td>
                  <td className="px-4 py-3 text-center">{o.itemCount}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatLAK(o.totalAmount)}</td>
                  <td className="px-4 py-3 text-center">
                    <Badge
                      variant={
                        o.status === "RECEIVED" ? "success" : o.status === "ORDERED" ? "warning" : "danger"
                      }
                    >
                      {o.status === "RECEIVED"
                        ? t("po.statusReceived")
                        : o.status === "ORDERED"
                        ? t("po.statusOrdered")
                        : t("po.statusCancelled")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {o.status === "ORDERED" && (
                      <Button variant="ghost" size="sm" onClick={() => handleCancel(o.id)} className="text-rose-600">
                        <XCircle className="h-3.5 w-3.5" />
                        {t("common.cancel")}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t("po.new")} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}
          <div>
            <Label>{t("po.supplier")} *</Label>
            <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-2">
            <div className="min-w-0 flex-1">
              <Label>{t("sales.addItem")}</Label>
              <Select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name} ({formatLAK(p.costPrice)} / {p.unit})
                  </option>
                ))}
              </Select>
            </div>
            <Button type="button" variant="secondary" onClick={addItem} className="w-full sm:w-auto shrink-0">
              <Plus className="h-4 w-4" />
              {t("common.add")}
            </Button>
          </div>

          <div className="rounded-lg border border-slate-200 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3 py-2">{t("products.name")}</th>
                  <th className="px-3 py-2 w-24 text-center">{t("sales.quantity")}</th>
                  <th className="px-3 py-2 w-36 text-right">{t("imports.unitCost")}</th>
                  <th className="px-3 py-2 text-right">{t("sales.subtotal")}</th>
                  <th className="px-3 py-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.productId}>
                    <td className="px-3 py-2 font-medium">{item.name}</td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((x) =>
                              x.productId === item.productId
                                ? { ...x, quantity: Math.max(1, parseInt(e.target.value || "1", 10) || 1) }
                                : x
                            )
                          )
                        }
                        className="h-7 text-center"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <AmountInput
                        value={item.unitCost}
                        onChange={(v) =>
                          setItems((prev) =>
                            prev.map((x) => (x.productId === item.productId ? { ...x, unitCost: v } : x))
                          )
                        }
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums">
                      {formatLAK(item.quantity * item.unitCost)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((x) => x.productId !== item.productId))}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 border border-slate-200">
            <span className="text-xs font-semibold text-slate-600">{t("common.total")}</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">{formatLAK(totalAmount)}</span>
          </div>

          <div>
            <Label>{t("sales.note")}</Label>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving || items.length === 0}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
