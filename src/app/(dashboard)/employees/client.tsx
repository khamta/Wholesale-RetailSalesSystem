"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { useOptimisticList } from "@/hooks/use-optimistic-list";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button, Input, Label, Modal, Textarea } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { createEmployee, deleteEmployee, updateEmployee } from "./actions";

export interface EmployeeRow {
  id: string;
  code: string;
  name: string;
  position: string;
  phone: string;
  address: string | null;
}

export function EmployeesClient({
  initialData,
  total,
  page,
  totalPages,
}: {
  initialData: EmployeeRow[];
  total: number;
  page: number;
  totalPages: number;
}) {
  const { t } = useI18n();
  const { items, setItems, error, setError, mutate } = useOptimisticList(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeRow | null>(null);
  const [deleting, setDeleting] = useState<EmployeeRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ code: "", name: "", position: "", phone: "", address: "" });

  useEffect(() => {
    setItems(initialData);
  }, [initialData, setItems]);

  const openCreate = () => {
    setEditing(null);
    setForm({ code: "", name: "", position: "", phone: "", address: "" });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (row: EmployeeRow) => {
    setEditing(row);
    setForm({
      code: row.code,
      name: row.name,
      position: row.position,
      phone: row.phone,
      address: row.address ?? "",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    let ok = false;
    if (editing) {
      ok = await mutate(
        (prev) => prev.map((r) => (r.id === editing.id ? { ...r, ...form } : r)),
        () => updateEmployee({ id: editing.id, ...form })
      );
    } else {
      ok = await mutate(
        (prev) => [{ id: `temp-${Date.now()}`, ...form }, ...prev],
        () => createEmployee(form)
      );
    }
    setSaving(false);
    if (ok) setModalOpen(false);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    await mutate(
      (prev) => prev.filter((r) => r.id !== deleting.id),
      () => deleteEmployee({ id: deleting.id })
    );
    setSaving(false);
    setDeleting(null);
  };

  const columns: Column<EmployeeRow>[] = [
    { key: "code", header: t("employees.code"), render: (r) => <span className="font-mono font-semibold">{r.code}</span> },
    { key: "name", header: t("employees.name"), render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
    { key: "position", header: t("employees.position"), render: (r) => r.position },
    { key: "phone", header: t("employees.phone"), render: (r) => r.phone },
    { key: "address", header: t("employees.address"), render: (r) => r.address ?? "-" },
    {
      key: "actions",
      header: t("common.actions"),
      className: "text-right",
      render: (r) => (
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
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold text-slate-900">{t("employees.title")}</h1>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t("common.add")}
        </Button>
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
        title={editing ? `${t("common.edit")} — ${t("employees.title")}` : `${t("common.add")} — ${t("employees.title")}`}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>{t("employees.code")} *</Label>
              <Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="EMP-004" />
            </div>
            <div>
              <Label>{t("employees.phone")} *</Label>
              <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="020 xxxx xxxx" />
            </div>
          </div>
          <div>
            <Label>{t("employees.name")} *</Label>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label>{t("employees.position")} *</Label>
            <Input required value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
          </div>
          <div>
            <Label>{t("employees.address")}</Label>
            <Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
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
