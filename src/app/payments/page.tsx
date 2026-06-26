"use client";

import { useEffect, useState } from "react";
import {
  getPayments,
  getTenants,
  createPayment,
  updatePayment,
  deletePayment,
} from "@/lib/firestore";
import { Payment, Tenant } from "@/types";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { Plus, Pencil, Trash2, Filter } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const now = new Date();
const THIS_MONTH = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

const EMPTY_FORM: Omit<Payment, "id" | "createdAt"> = {
  tenantId: "",
  tenantName: "",
  amount: 0,
  month: THIS_MONTH,
  paidDate: format(new Date(), "yyyy-MM-dd"),
  status: "paid",
  method: "cash",
  notes: "",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [monthFilter, setMonthFilter] = useState(THIS_MONTH);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const [p, t] = await Promise.all([getPayments(), getTenants()]);
    setPayments(p);
    setTenants(t);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const filtered = payments.filter((p) =>
    monthFilter ? p.month === monthFilter : true
  );

  const totalMonth = filtered
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, month: monthFilter || THIS_MONTH });
    setModalOpen(true);
  }

  function openEdit(p: Payment) {
    setEditing(p);
    setForm({
      tenantId: p.tenantId,
      tenantName: p.tenantName,
      amount: p.amount,
      month: p.month,
      paidDate: p.paidDate,
      status: p.status,
      method: p.method,
      notes: p.notes,
    });
    setModalOpen(true);
  }

  function handleTenantChange(tenantId: string) {
    const t = tenants.find((t) => t.id === tenantId);
    setForm((f) => ({
      ...f,
      tenantId,
      tenantName: t?.name ?? "",
      amount: t?.rentAmount ?? f.amount,
    }));
  }

  async function handleSave() {
    if (!form.tenantId || !form.amount) return;
    setSaving(true);
    if (editing) {
      await updatePayment(editing.id, form);
    } else {
      await createPayment(form);
    }
    setModalOpen(false);
    await load();
    setSaving(false);
  }

  async function handleDelete() {
    if (!deleteId) return;
    await deletePayment(deleteId);
    setDeleteId(null);
    await load();
  }

  const METHOD_LABELS: Record<Payment["method"], string> = {
    cash: "Efectivo",
    transfer: "Transferencia",
    card: "Tarjeta",
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pagos</h1>
          <p className="text-slate-500 text-sm mt-1">
            {filtered.filter((p) => p.status === "paid").length} pagos ·{" "}
            <span className="font-medium text-green-700">
              ${totalMonth.toLocaleString("es-MX")} cobrados
            </span>
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Registrar pago
        </button>
      </div>

      {/* Filtro por mes */}
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-4 h-4 text-slate-400" />
        <input
          type="month"
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {monthFilter && (
          <button
            onClick={() => setMonthFilter("")}
            className="text-xs text-slate-500 hover:text-slate-700"
          >
            Ver todos
          </button>
        )}
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            Cargando pagos...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            Sin pagos en este período
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-6 py-3 font-medium text-slate-600">Inquilino</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Mes</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Monto</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Método</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Fecha de pago</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-800">
                    {p.tenantName}
                  </td>
                  <td className="px-4 py-4 text-slate-600">
                    {format(new Date(p.month + "-01"), "MMM yyyy", { locale: es })}
                  </td>
                  <td className="px-4 py-4 font-semibold text-slate-800">
                    ${p.amount.toLocaleString("es-MX")}
                  </td>
                  <td className="px-4 py-4 text-slate-500">
                    {METHOD_LABELS[p.method]}
                  </td>
                  <td className="px-4 py-4 text-slate-500">{p.paidDate}</td>
                  <td className="px-4 py-4">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(p.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal crear / editar */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar pago" : "Registrar pago"}
      >
        <div className="space-y-4">
          <Field label="Inquilino">
            <select
              value={form.tenantId}
              onChange={(e) => handleTenantChange(e.target.value)}
              className={INPUT_CLASS}
              disabled={!!editing}
            >
              <option value="">Selecciona un inquilino...</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — Unidad {t.unit}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Mes">
              <input
                type="month"
                value={form.month}
                onChange={(e) => setForm({ ...form, month: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Monto ($)">
              <input
                type="number"
                value={form.amount || ""}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                className={INPUT_CLASS}
                placeholder="5000"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Fecha de pago">
              <input
                type="date"
                value={form.paidDate}
                onChange={(e) => setForm({ ...form, paidDate: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Método de pago">
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value as Payment["method"] })}
                className={INPUT_CLASS}
              >
                <option value="cash">Efectivo</option>
                <option value="transfer">Transferencia</option>
                <option value="card">Tarjeta</option>
              </select>
            </Field>
          </div>

          <Field label="Estado">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as Payment["status"] })}
              className={INPUT_CLASS}
            >
              <option value="paid">Pagado</option>
              <option value="pending">Pendiente</option>
              <option value="late">Vencido</option>
            </select>
          </Field>

          <Field label="Notas (opcional)">
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={`${INPUT_CLASS} resize-none`}
              rows={2}
              placeholder="Ej: Pago parcial, pagará resto el viernes..."
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !form.tenantId}
              className="px-4 py-2 text-sm bg-blue-700 hover:bg-blue-800 text-white rounded-lg transition-colors disabled:opacity-60"
            >
              {saving ? "Guardando..." : editing ? "Guardar cambios" : "Registrar"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal confirmar eliminación */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Eliminar pago"
      >
        <p className="text-slate-600 text-sm mb-6">
          ¿Seguro que deseas eliminar este registro de pago?
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDeleteId(null)}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            Cancelar
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg"
          >
            Eliminar
          </button>
        </div>
      </Modal>
    </div>
  );
}

const INPUT_CLASS =
  "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
