"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useCart } from "@/lib/cart";

export default function AddToCart({ id, title }: { id: string; title: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1300);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      className={`btn${done ? " added-ok" : ""}`}
      aria-label={`Añadir ${title} al carrito`}
      onClick={() => { add(id); setDone(true); }}
    >
      {done ? "✓ Añadido" : <><Icon c="C" /> Añadir</>}
    </button>
  );
}
