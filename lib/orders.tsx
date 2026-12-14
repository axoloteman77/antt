"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getDb } from "./api";

export type OrderLine = { id: string; title: string; category: "tienda" | "miniaturas"; price: number; qty: number };
export type Order = { id: string; date: string; lines: OrderLine[] };

type Ctx = { orders: Order[]; ready: boolean; addOrder: (lines: OrderLine[]) => Promise<boolean>; clearOrders: () => Promise<void>; reload: () => Promise<void> };
const C = createContext<Ctx>({ orders: [], ready: false, addOrder: async () => false, clearOrders: async () => {}, reload: async () => {} });

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    try { setOrders((await getDb()).orders); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { reload(); }, [reload]);

  const addOrder = useCallback(async (lines: OrderLine[]) => {
    const ok = await api("order", lines);
    if (ok) await reload();
    return ok;
  }, [reload]);
  const clearOrders = useCallback(async () => { if (await api("clearOrders")) await reload(); }, [reload]);

  return <C.Provider value={{ orders, ready, addOrder, clearOrders, reload }}>{children}</C.Provider>;
}

export const useOrders = () => useContext(C);
