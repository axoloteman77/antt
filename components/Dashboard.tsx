"use client";

import { useEffect, useMemo, useState } from "react";
import { miniaturas, productos, type Product } from "@/lib/data";
import { parsePrice } from "@/lib/cart";
import { useOrders, type Order } from "@/lib/orders";
import { useStore } from "@/lib/store";

type Sale = { orderId: string; date: Date; id: string; title: string; category: "tienda" | "miniaturas"; price: number; qty: number };

const money = (n: number) => `$ ${n.toLocaleString("es", { maximumFractionDigits: 2 })}`;
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const cat = (p: Product): "tienda" | "miniaturas" => p.category ?? (p.id.startsWith("m") ? "miniaturas" : "tienda");

// datos de ejemplo reproducibles (para ver el dashboard con movimiento)
function demoSales(items: Product[]): Sale[] {
  let a = 1234567;
  const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out: Sale[] = [];
  if (!items.length) return out;
  for (let d = 29; d >= 0; d--) {
    const day = new Date(); day.setHours(12, 0, 0, 0); day.setDate(day.getDate() - d);
    const weekend = [0, 6].includes(day.getDay());
    const n = Math.floor(rnd() * 3) + (weekend ? 2 : 1);
    for (let i = 0; i < n; i++) {
      const lines = Math.floor(rnd() * 2) + 1;
      for (let l = 0; l < lines; l++) {
        const p = items[Math.floor(rnd() * items.length)];
        const price = parsePrice(p.price) || 20 + Math.floor(rnd() * 8) * 10;
        out.push({ orderId: `d${d}-${i}`, date: day, id: p.id, title: p.title, category: cat(p), price, qty: Math.floor(rnd() * 3) + 1 });
      }
    }
  }
  return out;
}

function flatten(orders: Order[]): Sale[] {
  return orders.flatMap((o) => o.lines.map((l) => ({ orderId: o.id, date: new Date(o.date), ...l })));
}

export default function Dashboard() {
  const { orders, ready, clearOrders } = useOrders();
  const { custom, ready: storeReady } = useStore();
  const [range, setRange] = useState<7 | 14 | 30>(14);
  const [demo, setDemo] = useState<boolean | null>(null);

  useEffect(() => { if (ready && demo === null) setDemo(orders.length === 0); }, [ready, orders.length, demo]);

  const catalog = useMemo(
    () => [...custom, ...productos, ...miniaturas].filter((p) => p.tag !== "Próximamente"),
    [custom],
  );

  const real = useMemo(() => flatten(orders), [orders]);
  const sales = useMemo(() => (demo ? demoSales(catalog) : real), [demo, real, catalog]);

  const data = useMemo(() => {
    const from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - (range - 1));
    const inRange = sales.filter((s) => s.date >= from);
    const revenue = inRange.reduce((n, s) => n + s.price * s.qty, 0);
    const units = inRange.reduce((n, s) => n + s.qty, 0);
    const orderCount = new Set(inRange.map((s) => s.orderId)).size;

    const days: { key: string; label: string; value: number }[] = [];
    for (let i = 0; i < range; i++) {
      const d = new Date(from); d.setDate(from.getDate() + i);
      days.push({ key: dayKey(d), label: `${d.getDate()}/${d.getMonth() + 1}`, value: 0 });
    }
    inRange.forEach((s) => { const x = days.find((d) => d.key === dayKey(s.date)); if (x) x.value += s.price * s.qty; });

    const byProd = new Map<string, { title: string; units: number; revenue: number }>();
    inRange.forEach((s) => {
      const x = byProd.get(s.id) ?? { title: s.title, units: 0, revenue: 0 };
      x.units += s.qty; x.revenue += s.price * s.qty; byProd.set(s.id, x);
    });
    const top = [...byProd.values()].sort((a, b) => b.units - a.units).slice(0, 5);

    const byCat = { tienda: 0, miniaturas: 0 };
    inRange.forEach((s) => { byCat[s.category] += s.price * s.qty; });

    const recent = [...new Map(inRange.map((s) => [s.orderId, s])).keys()]
      .map((id) => {
        const ls = inRange.filter((s) => s.orderId === id);
        return { id, date: ls[0].date, items: ls.reduce((n, s) => n + s.qty, 0), total: ls.reduce((n, s) => n + s.price * s.qty, 0) };
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 6);

    return { revenue, units, orderCount, days, top, byCat, recent };
  }, [sales, range]);

  // el stock solo baja con ventas reales (los datos de ejemplo no lo tocan)
  const stockRows = useMemo(() => {
    const sold = new Map<string, number>();
    real.forEach((s) => sold.set(s.id, (sold.get(s.id) ?? 0) + s.qty));
    return catalog.map((p) => {
      const initial = p.stock ?? 0;
      const left = Math.max(0, initial - (sold.get(p.id) ?? 0));
      return { p, left, status: left === 0 ? "out" : left <= 3 ? "low" : "ok" } as const;
    });
  }, [catalog, real]);

  if (!ready || !storeReady || demo === null) return <p className="muted">Cargando…</p>;

  const totalStock = stockRows.reduce((n, r) => n + r.left, 0);
  const stockValue = stockRows.reduce((n, r) => n + r.left * parsePrice(r.p.price), 0);
  const low = stockRows.filter((r) => r.status === "low").length;
  const out = stockRows.filter((r) => r.status === "out").length;
  const ticket = data.orderCount ? data.revenue / data.orderCount : 0;
  const catTotal = data.byCat.tienda + data.byCat.miniaturas;

  const max = Math.max(1, ...data.days.map((d) => d.value));
  const W = 640, H = 220, padL = 8, padB = 26, bw = (W - padL) / data.days.length;
  const every = Math.ceil(data.days.length / 8);

  const kpis = [
    { label: "Ingresos", value: money(data.revenue) },
    { label: "Pedidos", value: String(data.orderCount) },
    { label: "Unidades vendidas", value: String(data.units) },
    { label: "Ticket promedio", value: money(ticket) },
    { label: "Unidades en stock", value: String(totalStock) },
    { label: "Valor del stock", value: money(stockValue) },
  ];

  return (
    <div className="dash">
      <div className="dash-tools">
        <div className="seg" role="group" aria-label="Periodo">
          {([7, 14, 30] as const).map((r) => (
            <button key={r} type="button" className={`btn${range === r ? "" : " ghost"}`} aria-pressed={range === r} onClick={() => setRange(r)}>{r} días</button>
          ))}
        </div>
        <label className="chk">
          <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
          Datos de ejemplo
        </label>
      </div>
      {demo ? (
        <p className="note-demo">Estás viendo ventas de ejemplo. Desactiva la casilla para ver los pedidos reales del carrito{orders.length === 0 ? " (aún no hay ninguno)" : ""}.</p>
      ) : orders.length === 0 ? (
        <p className="note-demo">Todavía no hay ventas. Se registran al pulsar “Finalizar pedido” en el carrito.</p>
      ) : null}

      <div className="kpis">
        {kpis.map((k, i) => (
          <div className="kpi" key={k.label} style={{ animationDelay: `${i * 70}ms` }}>
            <span>{k.label}</span>
            <strong>{k.value}</strong>
          </div>
        ))}
      </div>

      <div className="panels">
        <section className="panel wide">
          <h2>Ventas por día</h2>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Ingresos de los últimos ${range} días`}>
            {[0.25, 0.5, 0.75, 1].map((g) => {
              const y = H - padB - (H - padB - 10) * g;
              return (
                <g key={g}>
                  <line x1={padL} x2={W} y1={y} y2={y} stroke="var(--line)" strokeDasharray="3 4" />
                  <text x={W} y={y - 3} textAnchor="end" fill="var(--muted)" fontSize="10">{money(max * g)}</text>
                </g>
              );
            })}
            {data.days.map((d, i) => {
              const h = (d.value / max) * (H - padB - 10);
              return (
                <g key={d.key}>
                  <rect className="bar" x={padL + i * bw + bw * 0.15} y={H - padB - h} width={bw * 0.7} height={Math.max(h, d.value ? 2 : 0)} style={{ animationDelay: `${i * 25}ms` }}>
                    <title>{`${d.label}: ${money(d.value)}`}</title>
                  </rect>
                  {i % every === 0 && <text x={padL + i * bw + bw / 2} y={H - 8} textAnchor="middle" fill="var(--muted)" fontSize="10">{d.label}</text>}
                </g>
              );
            })}
          </svg>
        </section>

        <section className="panel">
          <h2>Por sección</h2>
          {(["tienda", "miniaturas"] as const).map((c) => {
            const pct = catTotal ? (data.byCat[c] / catTotal) * 100 : 0;
            return (
              <div className="hbar" key={c}>
                <div className="hl"><span>{c === "tienda" ? "Tienda" : "Miniaturas"}</span><b>{money(data.byCat[c])}</b></div>
                <div className="track"><i style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
          <h2 style={{ marginTop: 26 }}>Más vendidos</h2>
          {data.top.length === 0 && <p className="muted">Sin ventas en este periodo.</p>}
          {data.top.map((t) => (
            <div className="hbar" key={t.title}>
              <div className="hl"><span>{t.title}</span><b>{t.units} u.</b></div>
              <div className="track"><i style={{ width: `${(t.units / data.top[0].units) * 100}%` }} /></div>
            </div>
          ))}
        </section>

        <section className="panel wide">
          <h2>Inventario <small>{out} agotados · {low} con stock bajo</small></h2>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Producto</th><th>Sección</th><th>Precio</th><th>Stock</th><th>Estado</th></tr></thead>
              <tbody>
                {stockRows.map(({ p, left, status }) => (
                  <tr key={p.id}>
                    <td>{p.title}</td>
                    <td>{cat(p) === "tienda" ? "Tienda" : "Miniaturas"}</td>
                    <td>{p.price}</td>
                    <td>{left}</td>
                    <td><span className={`st ${status}`}>{status === "out" ? "Agotado" : status === "low" ? "Bajo" : "Disponible"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <h2>Últimos pedidos</h2>
          {data.recent.length === 0 && <p className="muted">Sin pedidos en este periodo.</p>}
          <ul className="recent">
            {data.recent.map((r) => (
              <li key={r.id}>
                <span>{r.date.toLocaleDateString("es", { day: "numeric", month: "short" })}<small>{r.items} artículo{r.items === 1 ? "" : "s"}</small></span>
                <b>{money(r.total)}</b>
              </li>
            ))}
          </ul>
          {!demo && orders.length > 0 && (
            <button type="button" className="rm-link" onClick={() => { if (confirm("¿Borrar todo el historial de ventas?")) clearOrders(); }}>Borrar historial de ventas</button>
          )}
        </section>
      </div>
    </div>
  );
}
