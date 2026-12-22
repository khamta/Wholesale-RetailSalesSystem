"use client";

import { useEffect, useState } from "react";
import type { Role } from "@prisma/client";
import { Eye, EyeOff, KeyRound, Pencil, Plus, Shield, Trash2, UserCheck, Users } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { formatDateTime } from "@/lib/format";
import { useOptimisticList } from "@/hooks/use-optimistic-list";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Badge, Button, Card, Input, Label, Modal, Select } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { createUser, deleteUser, resetUserPassword, updateUser } from "./actions";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  employee: {
    id: string;
    code: string;
    name: string;
    position: string;
  } | null;
}

export interface EmployeeOption {
  id: string;
  code: string;
  name: string;
  position: string;
  userId: string | null;
}

interface UsersClientProps {
  initialData: UserRow[];
  employees: EmployeeOption[];
  currentUserId: string;
  stats: {
    total: number;
    admins: number;
    staff: number;
  };
  total: number;
  page: number;
  totalPages: number;
}

export function UsersClient({
  initialData,
  employees,
  currentUserId,
  stats,
  total,
  page,
  totalPages,
}: UsersClientProps) {
  const { t } = useI18n();
  const { items, setItems, error, setError, mutate } = useOptimisticList(initialData);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [resetting, setResetting] = useState<UserRow | null>(null);
  const [deleting, setDeleting] = useState<UserRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER" as Role,
    employeeId: "",
  });

  const [resetForm, setResetForm] = useState({
    password: "",
    confirmPassword: "",
  });
  const [resetError, setResetError] = useState<string | null>(null);
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setItems(initialData);
  }, [initialData, setItems]);

  const availableEmployees = employees.filter(
    (emp) => !emp.userId || (editing && emp.userId === editing.id)
  );

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      email: "",
      password: "",
      role: "USER",
      employeeId: "",
    });
    setShowFormPassword(false);
    setError(null);
    setSuccessMsg(null);
    setModalOpen(true);
  };

  const openEdit = (row: UserRow) => {
    setEditing(row);
    setForm({
      name: row.name,
      email: row.email,
      password: "",
      role: row.role,
      employeeId: row.employee?.id ?? "",
    });
    setShowFormPassword(false);
    setError(null);
    setSuccessMsg(null);
    setModalOpen(true);
  };

  const openReset = (row: UserRow) => {
    setResetting(row);
    setResetForm({ password: "", confirmPassword: "" });
    setShowResetPassword(false);
    setShowResetConfirm(false);
    setResetError(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);

    const linkedEmployee =
      employees.find((emp) => emp.id === form.employeeId) ?? null;

    let ok = false;
    if (editing) {
      ok = await mutate(
        (prev) =>
          prev.map((r) =>
            r.id === editing.id
              ? {
                  ...r,
                  name: form.name,
                  email: form.email.toLowerCase(),
                  role: form.role,
                  employee: linkedEmployee
                    ? {
                        id: linkedEmployee.id,
                        code: linkedEmployee.code,
                        name: linkedEmployee.name,
                        position: linkedEmployee.position,
                      }
                    : null,
                }
              : r
          ),
        () =>
          updateUser({
            id: editing.id,
            name: form.name,
            email: form.email,
            role: form.role,
            employeeId: form.employeeId || null,
            password: form.password || null,
          })
      );
    } else {
      ok = await mutate(
        (prev) => [
          {
            id: `temp-${Date.now()}`,
            name: form.name,
            email: form.email.toLowerCase(),
            role: form.role,
            createdAt: new Date().toISOString(),
            employee: linkedEmployee
              ? {
                  id: linkedEmployee.id,
                  code: linkedEmployee.code,
                  name: linkedEmployee.name,
                  position: linkedEmployee.position,
                }
              : null,
          },
          ...prev,
        ],
        () =>
          createUser({
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role,
            employeeId: form.employeeId || null,
          })
      );
    }

    setSaving(false);
    if (ok) setModalOpen(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetting) return;
    if (resetForm.password.length < 6) {
      setResetError(t("users.passwordMinLength"));
      return;
    }
    if (resetForm.password !== resetForm.confirmPassword) {
      setResetError(t("users.passwordMismatch"));
      return;
    }

    setSaving(true);
    setResetError(null);
    const res = await resetUserPassword({
      id: resetting.id,
      password: resetForm.password,
    });
    setSaving(false);

    if (!res.ok) {
      setResetError(res.error);
      return;
    }

    setResetting(null);
    setSuccessMsg(t("users.passwordResetSuccess"));
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    setSuccessMsg(null);
    await mutate(
      (prev) => prev.filter((r) => r.id !== deleting.id),
      () => deleteUser({ id: deleting.id })
    );
    setSaving(false);
    setDeleting(null);
  };

  const columns: Column<UserRow>[] = [
    {
      key: "name",
      header: t("users.name"),
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-900">{r.name || "-"}</span>
          {r.id === currentUserId && (
            <Badge variant="success">{t("users.you")}</Badge>
          )}
        </div>
      ),
    },
    {
      key: "email",
      header: t("users.email"),
      render: (r) => <span className="font-mono text-xs text-slate-700">{r.email}</span>,
    },
    {
      key: "role",
      header: t("users.role"),
      render: (r) => (
        <Badge variant={r.role === "ADMIN" ? "info" : "default"}>
          {r.role === "ADMIN" ? t("auth.roleAdmin") : t("auth.roleUser")}
        </Badge>
      ),
    },
    {
      key: "employee",
      header: t("users.linkedEmployee"),
      render: (r) =>
        r.employee ? (
          <div>
            <span className="font-mono text-xs font-semibold text-teal-700">{r.employee.code}</span>
            <span className="ml-1.5 text-xs text-slate-600">{r.employee.name}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-400">{t("users.notLinked")}</span>
        ),
    },
    {
      key: "createdAt",
      header: t("users.createdAt"),
      render: (r) => <span className="text-xs text-slate-500">{formatDateTime(r.createdAt)}</span>,
    },
    {
      key: "actions",
      header: t("common.actions"),
      className: "text-right",
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openEdit(r)}
            title={t("common.edit")}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openReset(r)}
            title={t("users.resetPassword")}
            className="text-amber-600 hover:text-amber-700"
          >
            <KeyRound className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={r.id === currentUserId}
            onClick={() => setDeleting(r)}
            title={t("common.delete")}
            className="text-rose-600 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">{t("users.title")}</h1>
          <p className="text-xs text-slate-500">{t("users.subtitle")}</p>
        </div>
        <Button onClick={openCreate} className="shrink-0">
          <Plus className="h-4 w-4" />
          {t("common.add")}
        </Button>
      </div>

      {/* Summary KPIs from real DB */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">{t("users.totalUsers")}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{stats.total}</p>
            </div>
            <div className="rounded-lg bg-teal-50 p-2.5 text-teal-700">
              <Users className="h-5 w-5" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">{t("users.adminCount")}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{stats.admins}</p>
            </div>
            <div className="rounded-lg bg-sky-50 p-2.5 text-sky-700">
              <Shield className="h-5 w-5" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">{t("users.staffCount")}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{stats.staff}</p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      <DataTable columns={columns} data={items} total={total} page={page} totalPages={totalPages} />

      {/* Create / Edit User Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `${t("common.edit")} — ${t("users.title")}` : `${t("common.add")} — ${t("users.title")}`}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>{t("users.name")} *</Label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="ທ້າວ ສົມຊາຍ ໃຈດີ"
            />
          </div>

          <div>
            <Label>{t("users.email")} *</Label>
            <Input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="user@souksamai.la"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>{t("users.role")} *</Label>
              <Select
                value={form.role}
                disabled={editing?.id === currentUserId}
                onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
              >
                <option value="ADMIN">{t("auth.roleAdmin")} (ADMIN)</option>
                <option value="USER">{t("auth.roleUser")} (USER)</option>
              </Select>
            </div>

            <div>
              <Label>{t("users.linkedEmployee")}</Label>
              <Select
                value={form.employeeId}
                onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              >
                <option value="">{t("users.notLinked")}</option>
                {availableEmployees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.code} — {emp.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <Label>
              {editing ? t("users.newPasswordOptional") : `${t("auth.password")} *`}
            </Label>
            <div className="relative">
              <Input
                type={showFormPassword ? "text" : "password"}
                required={!editing}
                minLength={editing ? undefined : 6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editing ? t("users.leaveBlankToKeep") : t("users.passwordMinLength")}
                className="pr-9"
              />
              <button
                type="button"
                onClick={() => setShowFormPassword((prev) => !prev)}
                aria-label={showFormPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
              >
                {showFormPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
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

      {/* Reset Password Modal */}
      <Modal
        open={!!resetting}
        onClose={() => setResetting(null)}
        title={`${t("users.resetPassword")} — ${resetting?.email ?? ""}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleResetPassword} className="space-y-3">
          {resetError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {resetError}
            </div>
          )}
          <div>
            <Label>{t("users.newPassword")} *</Label>
            <div className="relative">
              <Input
                type={showResetPassword ? "text" : "password"}
                required
                minLength={6}
                value={resetForm.password}
                onChange={(e) => setResetForm({ ...resetForm, password: e.target.value })}
                placeholder={t("users.passwordMinLength")}
                className="pr-9"
              />
              <button
                type="button"
                onClick={() => setShowResetPassword((prev) => !prev)}
                aria-label={showResetPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
              >
                {showResetPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <Label>{t("users.confirmPassword")} *</Label>
            <div className="relative">
              <Input
                type={showResetConfirm ? "text" : "password"}
                required
                minLength={6}
                value={resetForm.confirmPassword}
                onChange={(e) => setResetForm({ ...resetForm, confirmPassword: e.target.value })}
                className="pr-9"
              />
              <button
                type="button"
                onClick={() => setShowResetConfirm((prev) => !prev)}
                aria-label={showResetConfirm ? t("auth.hidePassword") : t("auth.showPassword")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
              >
                {showResetConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setResetting(null)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={saving}
      />
    </div>
  );
}
