"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Role } from "@prisma/client";
import { useI18n } from "@/i18n/client";
import { useOptimisticList } from "@/hooks/use-optimistic-list";
import { formatLAK } from "@/lib/format";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Badge, Button, Input, Label, Modal, Select, Textarea } from "@/components/ui/primitives";
import { AmountInput } from "@/components/ui/amount-input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { createProduct, deleteProduct, updateProduct } from "./actions";

export interface ProductRow {
  id: string;
  code: string;
  barcode: string | null;
  name: string;
  categoryId: string;
  categoryName: string;
  costPrice: number;
  wholesalePrice: number;
  retailPrice: number;
  stock: number;
  unit: string;
  description: string | null;
}

export function ProductsClient({
  initialData,
  categories,
  total,
  page,
  totalPages,
  role,
}: {
  initialData: ProductRow[];
  categories: Array<{ id: string; name: string }>;
  total: number;
  page: number;
  totalPages: number;
  role: Role;
}) {
  const { t } = useI18n();
  const { items, setItems, error, setError, mutate } = useOptimisticList(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [deleting, setDeleting] = useState<ProductRow | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    code: "",
    barcode: "",
    name: "",
    categoryId: categories[0]?.id ?? "",
    costPrice: 0,
    wholesalePrice: 0,
    retailPrice: 0,
    stock: 0,
    unit: "ແພັກ",
    description: "",
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setItems(initialData);
  }, [initialData, setItems]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (row: ProductRow) => {
    setEditing(row);
    setForm({
      code: row.code,
      barcode: row.barcode ?? "",
      name: row.name,
      categoryId: row.categoryId,
      costPrice: row.costPrice,
      wholesalePrice: row.wholesalePrice,
      retailPrice: row.retailPrice,
      stock: row.stock,
      unit: row.unit,
      description: row.description ?? "",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const catName = categories.find((c) => c.id === form.categoryId)?.name ?? "";
    const ok = editing
      ? await mutate(
          (prev) => prev.map((r) => (r.id === editing.id ? { ...r, ...form, categoryName: catName } : r)),
          () => updateProduct({ id: editing.id, ...form })
        )
      : await mutate(
          (prev) => [{ id: `temp-${Date.now()}`, ...form, categoryName: catName }, ...prev],
          () => createProduct(form)
        );
    setSaving(false);
    if (ok) setModalOpen(false);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    await mutate(
      (prev) => prev.filter((r) => r.id !== deleting.id),
      () => deleteProduct({ id: deleting.id })
    );
    setSaving(false);
    setDeleting(null);
  };

  const columns: Column<ProductRow>[] = [
    {
      key: "code",
      header: t("products.code"),
      render: (r) => (
        <div>
          <p className="font-mono font-semibold text-slate-900">{r.code}</p>
          {r.barcode && <p className="text-[11px] text-slate-400">{r.barcode}</p>}
        </div>
      ),
    },
    {
      key: "name",
      header: t("products.name"),
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.name}</p>
          <p className="text-xs text-slate-500">{r.categoryName}</p>
        </div>
      ),
    },
    { key: "cost", header: t("products.costPrice"), className: "text-right tabular-nums", render: (r) => formatLAK(r.costPrice) },
    { key: "wholesale", header: t("products.wholesalePrice"), className: "text-right tabular-nums", render: (r) => formatLAK(r.wholesalePrice) },
    { key: "retail", header: t("products.retailPrice"), className: "text-right tabular-nums", render: (r) => formatLAK(r.retailPrice) },
    {
      key: "stock",
      header: t("products.stock"),
      className: "text-center",
      render: (r) => (
        <Badge variant={r.stock <= 5 ? "danger" : r.stock <= 15 ? "warning" : "success"}>
          {r.stock} {r.unit}
        </Badge>
      ),
    },
    ...(role === "ADMIN"
      ? [
          {
            key: "actions",
            header: t("common.actions"),
            className: "text-right",
            render: (r: ProductRow) => (
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" onClick={() => openEdit(r)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(r)} className="text-rose-600 hover:text-rose-700">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold text-slate-900">{t("products.title")}</h1>
        {role === "ADMIN" && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {t("common.add")}
          </Button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      <DataTable columns={columns} data={items} total={total} page={page} totalPages={totalPages} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `${t("common.edit")} — ${t("products.title")}` : `${t("common.add")} — ${t("products.title")}`}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>{t("products.code")} *</Label>
              <Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="PRD-011" />
            </div>
            <div>
              <Label>{t("products.barcode")}</Label>
              <Input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} placeholder="8850..." />
            </div>
          </div>
          <div>
            <Label>{t("products.name")} *</Label>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label>{t("products.category")} *</Label>
              <Select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>{t("products.stock")} *</Label>
              <Input
                type="number"
                min={0}
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value || "0", 10) || 0 })}
              />
            </div>
            <div>
              <Label>{t("products.unit")} *</Label>
              <Input required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label>{t("products.costPrice")} *</Label>
              <AmountInput value={form.costPrice} onChange={(v) => setForm({ ...form, costPrice: v })} />
            </div>
            <div>
              <Label>{t("products.wholesalePrice")} *</Label>
              <AmountInput value={form.wholesalePrice} onChange={(v) => setForm({ ...form, wholesalePrice: v })} />
            </div>
            <div>
              <Label>{t("products.retailPrice")} *</Label>
              <AmountInput value={form.retailPrice} onChange={(v) => setForm({ ...form, retailPrice: v })} />
            </div>
          </div>
          <div>
            <Label>{t("products.description")}</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} loading={saving} />
    </div>
  );
}
