import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { Tenant, Payment } from "@/types";

// ─── COLECCIONES ─────────────────────────────────────────────────────────────
const TENANTS = "tenants";
const PAYMENTS = "payments";

// ─── INQUILINOS (Tenants) ────────────────────────────────────────────────────

export async function getTenants(): Promise<Tenant[]> {
  const snap = await getDocs(
    query(collection(db, TENANTS), orderBy("name", "asc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Tenant));
}

export async function getTenant(id: string): Promise<Tenant | null> {
  const snap = await getDoc(doc(db, TENANTS, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Tenant;
}

export async function createTenant(
  data: Omit<Tenant, "id" | "createdAt">
): Promise<string> {
  const ref = await addDoc(collection(db, TENANTS), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateTenant(
  id: string,
  data: Partial<Omit<Tenant, "id" | "createdAt">>
): Promise<void> {
  await updateDoc(doc(db, TENANTS, id), data);
}

export async function deleteTenant(id: string): Promise<void> {
  await deleteDoc(doc(db, TENANTS, id));
}

// ─── PAGOS (Payments) ────────────────────────────────────────────────────────

export async function getPayments(): Promise<Payment[]> {
  const snap = await getDocs(
    query(collection(db, PAYMENTS), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
}

export async function getPaymentsByTenant(tenantId: string): Promise<Payment[]> {
  const snap = await getDocs(
    query(
      collection(db, PAYMENTS),
      where("tenantId", "==", tenantId),
      orderBy("createdAt", "desc")
    )
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
}

export async function getPaymentsByMonth(month: string): Promise<Payment[]> {
  // month: "YYYY-MM"
  const snap = await getDocs(
    query(
      collection(db, PAYMENTS),
      where("month", "==", month),
      orderBy("createdAt", "desc")
    )
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
}

export async function createPayment(
  data: Omit<Payment, "id" | "createdAt">
): Promise<string> {
  const ref = await addDoc(collection(db, PAYMENTS), {
    ...data,
    createdAt: serverTimestamp(),
  });

  // Actualizar estado del inquilino a "active" al registrar pago
  await updateDoc(doc(db, TENANTS, data.tenantId), { status: "active" });

  return ref.id;
}

export async function updatePayment(
  id: string,
  data: Partial<Omit<Payment, "id" | "createdAt">>
): Promise<void> {
  await updateDoc(doc(db, PAYMENTS, id), data);
}

export async function deletePayment(id: string): Promise<void> {
  await deleteDoc(doc(db, PAYMENTS, id));
}

// ─── UTILIDADES ──────────────────────────────────────────────────────────────

/** Marca como "late" a inquilinos con pago vencido este mes */
export async function markLateTenantsThisMonth(): Promise<void> {
  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

  const tenants = await getTenants();
  const payments = await getPaymentsByMonth(currentMonth);

  const paidIds = new Set(payments.filter((p) => p.status === "paid").map((p) => p.tenantId));

  for (const tenant of tenants) {
    if (tenant.status === "active" && !paidIds.has(tenant.id)) {
      const dueDate = new Date(today.getFullYear(), today.getMonth(), tenant.rentDueDay);
      if (today > dueDate) {
        await updateTenant(tenant.id, { status: "late" });
      }
    }
  }
}
