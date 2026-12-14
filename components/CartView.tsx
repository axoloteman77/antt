"use client";

import Link from "next/link";
import Icon from "./Icon";
import { useState } from "react";
import { miniaturas, productos, type Product } from "@/lib/data";
import { parsePrice, useCart } from "@/lib/cart";
import { useStore } from "@/lib/store";
import { useOrders } from "@/lib/orders";

export default function CartView() {
  const { lines, setQty, remove, clear } = useCart();
  const { custom, ready } = useStore();
  const { addOrder } = useOrders();
  const [sent, setSent] = useState(false);

  const all: Product[] = [...custom, ...productos, ...miniaturas];
  const rows = lines
    .map((l) => ({ ...l, p: all.find((p) => p.id === l.id) }))
    .filter((r): r is typeof r & { p: Product } => !!r.p);
  const total = rows.reduce((s, r) => s + parsePrice(r.p.price) * r.qty, 0);
  const fmt = (n: number) => `$ ${n.toLocaleString("es", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

  if (sent) {
    return (
      <div className="ok" role="status">
        Pedido registrado. ¡Gracias!
        <div style={{ marginTop: 12 }}><Link className="btn" href="/">Seguir comprando</Link></div>
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="empty-cart rise">
        <p><Icon c="C" /> {ready ? "Tu carrito está vacío." : "Cargando…"}</p>
        <Link className="btn" href="/">Ver tienda</Link>
      </div>
    );
  }

  return (
    <div className="cart">
      <ul>
        {rows.map(({ p, qty }) => (
          <li key={p.id}>
            <div className="thumb">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image ?? "/assets/logo.svg"} alt="" className={p.image ? "" : "noimg"} />
            </div>
            <div className="info">
              <strong>{p.title}</strong>
              <small>{p.price}</small>
            </div>
            <div className="qty" role="group" aria-label={`Cantidad de ${p.title}`}>
              <button type="button" onClick={() => setQty(p.id, qty - 1)} aria-label="Menos">−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty(p.id, qty + 1)} aria-label="Más">+</button>
            </div>
            <button type="button" className="rm" onClick={() => remove(p.id)} aria-label={`Quitar ${p.title}`}><Icon c="T" /></button>
          </li>
        ))}
      </ul>
      <div className="total">
        <span>Total</span>
        <strong>{fmt(total)}</strong>
      </div>
      <div className="cta">
        <button type="button" className="btn" onClick={async () => {
          const ok = await addOrder(rows.map((r) => ({
            id: r.p.id, title: r.p.title, price: parsePrice(r.p.price), qty: r.qty,
            category: (r.p.category ?? (r.p.id.startsWith("m") ? "miniaturas" : "tienda")) as "tienda" | "miniaturas",
          })));
          if (ok) { setSent(true); clear(); }
        }}>Finalizar pedido</button>
        <button type="button" className="btn ghost" onClick={clear}>Vaciar</button>
      </div>
    </div>
  );
}
