"use client";

import { useEffect, useState } from "react";
import { getTenants, getPaymentsByMonth } from "@/lib/firestore";
import { DashboardStats, Payment, Tenant } from "@/types";
import StatusBadge from "@/components/ui/StatusBadge";
import { Users, CreditCard, AlertTriangle, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [lateTenants, setLateTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

      const [tenants, payments] = await Promise.all([
        getTenants(),
        getPaymentsByMonth(month),
      ]);

      const activeTenants = tenants.filter((t) => t.status === "active").length;
      const lateTenantsArr = tenants.filter((t) => t.status === "late");
      const collected = payments
        .filter((p) => p.status === "paid")
        .reduce((sum, p) => sum + p.amount, 0);
      const pending = payments
        .filter((p) => p.status === "pending")
        .reduce((sum, p) => sum + p.amount, 0);

      setStats({
        totalTenants: tenants.length,
        activeTenants,
        lateTenants: lateTenantsArr.length,
        totalCollectedThisMonth: collected,
        pendingThisMonth: pending,
        collectionRate:
          tenants.length > 0
            ? Math.round((payments.filter((p) => p.status === "paid").length / tenants.length) * 100)
            : 0,
      });

      setLateTenants(lateTenantsArr);
      setRecentPayments(payments.slice(0, 5));
      setLoading(false);
    }

    load();
  }, []);

  const currentMonth = format(new Date(), "MMMM yyyy", { locale: es });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <div className="text-slate-400 text-sm">Cargando resumen...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 capitalize">
          {currentMonth}
        </h1>
        <p className="text-slate-500 text-sm mt-1">Resumen general del mes</p>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<Users className="w-5 h-5 text-blue-600" />}
          bg="bg-blue-50"
          label="Inquilinos activos"
          value={`${stats?.activeTenants} / ${stats?.totalTenants}`}
        />
        <StatCard
          icon={<CreditCard className="w-5 h-5 text-green-600" />}
          bg="bg-green-50"
          label="Cobrado este mes"
          value={`$${stats?.totalCollectedThisMonth.toLocaleString("es-MX")}`}
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5 text-red-500" />}
          bg="bg-red-50"
          label="Pagos vencidos"
          value={String(stats?.lateTenants)}
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5 text-purple-600" />}
          bg="bg-purple-50"
          label="Tasa de cobranza"
          value={`${stats?.collectionRate}%`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pagos recientes */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">
            Pagos recientes
          </h2>
          {recentPayments.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">
              Sin pagos registrados este mes
            </p>
          ) : (
            <div className="space-y-3">
              {recentPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {p.tenantName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {p.method === "cash"
                        ? "Efectivo"
                        : p.method === "transfer"
                        ? "Transferencia"
                        : "Tarjeta"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">
                      ${p.amount.toLocaleString("es-MX")}
                    </p>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Inquilinos con pagos vencidos */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">
            Pagos vencidos
          </h2>
          {lateTenants.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">
              ¡Todos al corriente! ✓
            </p>
          ) : (
            <div className="space-y-3">
              {lateTenants.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {t.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      Unidad {t.unit} · Vence día {t.rentDueDay}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">
                      ${t.rentAmount.toLocaleString("es-MX")}
                    </p>
                    <StatusBadge status="late" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  bg,
  label,
  value,
}: {
  icon: React.ReactNode;
  bg: string;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-slate-800">{value}</p>
    </div>
  );
}
