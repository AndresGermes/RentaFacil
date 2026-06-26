import { TenantStatus, PaymentStatus } from "@/types";

type Status = TenantStatus | PaymentStatus;

const STYLES: Record<Status, string> = {
  active: "bg-green-100 text-green-700 border-green-200",
  inactive: "bg-slate-100 text-slate-600 border-slate-200",
  late: "bg-red-100 text-red-700 border-red-200",
  paid: "bg-green-100 text-green-700 border-green-200",
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
};

const LABELS: Record<Status, string> = {
  active: "Activo",
  inactive: "Inactivo",
  late: "Vencido",
  paid: "Pagado",
  pending: "Pendiente",
};

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
