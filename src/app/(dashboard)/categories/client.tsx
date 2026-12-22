"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Role } from "@prisma/client";
import { useI18n } from "@/i18n/client";
import { useOptimisticList } from "@/hooks/use-optimistic-list";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Badge, Button, Input, Label, Modal } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { createCategory, deleteCategory, updateCategory } from "./actions";

export interface CategoryRow {
  id: string;
  code: string;
  name: string;
  productCount: number;
}

export function CategoriesClient({
  initialData,
  total,
  page,
  totalPages,
  role,
}: {
  initialData: CategoryRow[];
  total: number;
  page: number;
  totalPages: number;
  role: Role;
}) {
  const { t } = useI18n();
  const { items, setItems, error, setError, mutate } = useOptimisticList(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [deleting, setDeleting] = useState<CategoryRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ code: "", name: "" });

  useEffect(() => {
    setItems(initialData);
  }, [initialData, setItems]);

  const openCreate = () => {
    setEditing(null);
    setForm({ code: "", name: "" });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (row: CategoryRow) => {
    setEditing(row);
    setForm({ code: row.code, name: row.name });
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = editing
      ? await mutate(
          (prev) => prev.map((r) => (r.id === editing.id ? { ...r, ...form } : r)),
          () => updateCategory({ id: editing.id, ...form })
        )
      : await mutate(
          (prev) => [{ id: `temp-${Date.now()}`, ...form, productCount: 0 }, ...prev],
          () => createCategory(form)
        );
    setSaving(false);
    if (ok) setModalOpen(false);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    await mutate(
      (prev) => prev.filter((r) => r.id !== deleting.id),
      () => deleteCategory({ id: deleting.id })
    );
    setSaving(false);
    setDeleting(null);
  };

  const columns: Column<CategoryRow>[] = [
    { key: "code", header: t("categories.code"), render: (r) => <span className="font-mono font-semibold">{r.code}</span> },
    { key: "name", header: t("categories.name"), render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
    { key: "count", header: t("categories.productCount"), render: (r) => <Badge variant="info">{r.productCount}</Badge> },
    ...(role === "ADMIN"
      ? [
          {
            key: "actions",
            header: t("common.actions"),
            className: "text-right",
            render: (r: CategoryRow) => (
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
        <h1 className="text-lg sm:text-xl font-bold text-slate-900">{t("categories.title")}</h1>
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
        title={editing ? `${t("common.edit")} — ${t("categories.title")}` : `${t("common.add")} — ${t("categories.title")}`}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>{t("categories.code")} *</Label>
            <Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="CAT-006" />
          </div>
          <div>
            <Label>{t("categories.name")} *</Label>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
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
