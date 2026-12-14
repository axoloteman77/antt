"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getDb } from "./api";
import type { Product } from "./data";

type Store = {
  custom: Product[];
  admin: boolean;
  ready: boolean;
  add: (p: Omit<Product, "id" | "custom">) => Promise<boolean>;
  remove: (id: string) => Promise<void>;
  reload: () => Promise<void>;
};

const Ctx = createContext<Store>({ custom: [], admin: false, ready: false, add: async () => false, remove: async () => {}, reload: async () => {} });

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [custom, setCustom] = useState<Product[]>([]);
  const [admin, setAdmin] = useState(false);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    try {
      const d = await getDb();
      setCustom(d.products);
      setAdmin(d.admin);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { reload(); }, [reload]);

  const add = useCallback<Store["add"]>(async (p) => {
    const ok = await api("addProduct", { ...p, id: `c${Date.now()}`, custom: true });
    if (ok) await reload();
    return ok;
  }, [reload]);
  const remove = useCallback(async (id: string) => {
    if (await api("removeProduct", id)) await reload();
  }, [reload]);

  return <Ctx.Provider value={{ custom, admin, ready, add, remove, reload }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
