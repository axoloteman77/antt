"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const KEY = "mesa-facility:carrito";
export type Line = { id: string; qty: number };

type Cart = {
  lines: Line[];
  count: number;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const Ctx = createContext<Cart>({ lines: [], count: 0, add: () => {}, setQty: () => {}, remove: () => {}, clear: () => {} });

// "$ 1,200.50" -> 1200.5 ; "$ 00" -> 0
export function parsePrice(s: string): number {
  const n = parseFloat(s.replace(/[^0-9.,]/g, "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
  }, []);

  const commit = useCallback((fn: (l: Line[]) => Line[]) => {
    setLines((prev) => {
      const next = fn(prev);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const add = useCallback((id: string) => commit((l) =>
    l.some((x) => x.id === id) ? l.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x)) : [...l, { id, qty: 1 }]), [commit]);
  const setQty = useCallback((id: string, qty: number) => commit((l) =>
    qty <= 0 ? l.filter((x) => x.id !== id) : l.map((x) => (x.id === id ? { ...x, qty: Math.min(qty, 99) } : x))), [commit]);
  const remove = useCallback((id: string) => commit((l) => l.filter((x) => x.id !== id)), [commit]);
  const clear = useCallback(() => commit(() => []), [commit]);

  const count = lines.reduce((n, l) => n + l.qty, 0);
  return <Ctx.Provider value={{ lines, count, add, setQty, remove, clear }}>{children}</Ctx.Provider>;
}

export const useCart = () => useContext(Ctx);
