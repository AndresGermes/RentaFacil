export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  unit: string;
  rentAmount: number;
  rentDueDay: number; // día del mes: 1-31
  startDate: string;  // ISO string
  endDate: string;    // ISO string
  status: "active" | "inactive" | "late";
  createdAt: string;
}

export interface Payment {
  id: string;
  tenantId: string;
  tenantName: string;
  amount: number;
  month: string;       // "YYYY-MM"
  paidDate: string;    // ISO string
  status: "paid" | "pending" | "late";
  method: "cash" | "transfer" | "card";
  notes: string;
  createdAt: string;
}

export interface DashboardStats {
  totalTenants: number;
  activeTenants: number;
  lateTenants: number;
  totalCollectedThisMonth: number;
  pendingThisMonth: number;
  collectionRate: number; // porcentaje 0-100
}

export type TenantStatus = Tenant["status"];
export type PaymentStatus = Payment["status"];
export type PaymentMethod = Payment["method"];
