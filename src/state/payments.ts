// The payment history shown in the cabinet's Balance tab, kept in this browser per account.
// With no payment provider connected every row is a failed attempt; the balance itself is always 0.
import { useCallback, useEffect, useState } from "react";
import type { ServiceId } from "../../shared/services.js";

export interface PaymentRecord {
  id: string;
  at: string;
  kind: "service" | "topUp";
  serviceId?: ServiceId;
  listingName?: string;
  amount: number;
  method: "card" | "balance";
  status: "failed";
}

const LIMIT = 50;
const key = (userId: string) => `rentacarr.payments.${userId}`;
const EVENT = "rentacarr:payments";

function read(userId: string): PaymentRecord[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key(userId)) || "[]");
    return Array.isArray(value) ? value.filter((row) => row && typeof row.id === "string" && typeof row.amount === "number") : [];
  } catch {
    return [];
  }
}

/** Adds one attempt to the history of this account. */
export function recordPayment(userId: string, row: Omit<PaymentRecord, "id" | "at" | "status">) {
  const next: PaymentRecord = { ...row, id: crypto.randomUUID(), at: new Date().toISOString(), status: "failed" };
  try {
    localStorage.setItem(key(userId), JSON.stringify([next, ...read(userId)].slice(0, LIMIT)));
  } catch {
    /* storage full or private mode: the history is a convenience only */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function usePaymentHistory(userId: string | undefined): PaymentRecord[] {
  const [rows, setRows] = useState<PaymentRecord[]>(() => (userId ? read(userId) : []));
  const refresh = useCallback(() => setRows(userId ? read(userId) : []), [userId]);
  useEffect(() => {
    refresh();
    window.addEventListener(EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);
  return rows;
}
