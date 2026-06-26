"use client";

import { useEffect, useState } from "react";
import {
  getTenants,
  createTenant,
  updateTenant,
  deleteTenant,
} from "@/lib/firestore";
import { Tenant } from "@/types";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

const EMPTY_FORM: Omit<Tenant, "id" | "createdAt"> = {
  name: "",
  email: "",
  phone: "",
  unit: "",
  rentAmount: 0,
  rentDueDay: 5,
  startDate: "",
  endDate: "",
  status: "active",
};

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [filtered, setFiltered] = useState<Tenant[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Tenant | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const data = await getTenants();
    setTenants(data);
    setFiltered(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      tenants.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.unit.toLowerCase().includes(q) ||
          t.email.toLowerCase().includes(q)
      )
    );
  }, [search, tenants]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(t: Tenant) {
    setEditing(t);
    setForm({
      name: t.name,
      email: t.email,
      phone: t.phone,
      unit: t.unit,
      rentAmount: t.rentAmount,
      rentDueDay: t.rentDueDay,
      startDate: t.startDate,
      endDate: t.endDate,
      status: t.status,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.name || !form.unit || !form.rentAmount) return;
    setSaving(true);
    if (editing) {
      await updateTenant(editing.id, form);
    } else {
      await createTenant(form);
    }
    setModalOpen(false);
    await load();
    setSaving(false);
  }

  async function handleDelete() {
    if (!deleteId) return;
    await deleteTenant(deleteId);
    setDeleteId(null);
    await load();
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inquilinos</h1>
          <p className="text-slate-500 text-sm mt-1">
            {tenants.length} inquilinos registrados
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Agregar inquilino
        </button>
      </div>

      {/* Buscador */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, unidad o correo..."
          className="w-full max-w-sm pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            Cargando inquilinos...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            {search ? "Sin resultados para esa búsqueda" : "No hay inquilinos registrados aún"}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-6 py-3 font-medium text-slate-600">Nombre</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Unidad</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Renta</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Vence día</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Estado</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Contrato</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-800">{t.name}</p>
                    <p className="text-xs text-slate-400">{t.email}</p>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{t.unit}</td>
                  <td className="px-4 py-4 font-medium text-slate-800">
                    ${t.rentAmount.toLocaleString("es-MX")}
                  </td>
                  <td className="px-4 py-4 text-slate-600">{t.rentDueDay}</td>
                  <td className="px-4 py-4">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-400">
                    {t.startDate} — {t.endDate}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => openEdit(t)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(t.id)}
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
        title={editing ? "Editar inquilino" : "Agregar inquilino"}
      >
        <div className="space-y-4">
          <Field label="Nombre completo">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={INPUT_CLASS}
              placeholder="Ej: María López"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Unidad / Depto">
              <input
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className={INPUT_CLASS}
                placeholder="Ej: 3B"
              />
            </Field>
            <Field label="Renta mensual ($)">
              <input
                type="number"
                value={form.rentAmount || ""}
                onChange={(e) => setForm({ ...form, rentAmount: Number(e.target.value) })}
                className={INPUT_CLASS}
                placeholder="5000"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Correo electrónico">
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={INPUT_CLASS}
                placeholder="inquilino@mail.com"
              />
            </Field>
            <Field label="Teléfono">
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={INPUT_CLASS}
                placeholder="55 1234 5678"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Día de vencimiento">
              <input
                type="number"
                min={1}
                max={28}
                value={form.rentDueDay}
                onChange={(e) => setForm({ ...form, rentDueDay: Number(e.target.value) })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Estado">
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Tenant["status"] })}
                className={INPUT_CLASS}
              >
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
                <option value="late">Vencido</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Inicio de contrato">
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Fin de contrato">
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 text-sm bg-blue-700 hover:bg-blue-800 text-white rounded-lg transition-colors disabled:opacity-60"
            >
              {saving ? "Guardando..." : editing ? "Guardar cambios" : "Agregar"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal confirmar eliminación */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Eliminar inquilino"
      >
        <p className="text-slate-600 text-sm mb-6">
          Esta acción eliminará permanentemente al inquilino y no se puede deshacer.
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

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
