"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { api, getDb } from "@/lib/api";

export default function Calificar() {
  const [value, setValue] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const [stats, setStats] = useState({ count: 0, avg: 0 });
  const load = () => getDb().then((d) => setStats(d.rating)).catch(() => {});
  useEffect(() => { load(); }, []);

  return (
    <section>
      <div className="wrap" style={{ maxWidth: 620 }}>
        <h1 className="page-title">Califica la página</h1>
        <p className="muted">Elige una nota del 0 al 5.</p>
        <div className="rate" role="group" aria-label="Calificación">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" disabled={sent} aria-pressed={value === n}
              className={`btn${value === n ? "" : " ghost"}`} onClick={() => setValue(n)}>
              {n} <Icon c="S" />
            </button>
          ))}
        </div>
        <button type="button" className="btn" disabled={value === null || sent}
          onClick={async () => { if (await api("rate", value)) { setSent(true); load(); } }}>
          {sent ? "¡Gracias!" : "Enviar"}
        </button>
        {stats.count > 0 && <p className="muted" style={{ marginTop: 20 }}>Promedio: {stats.avg.toFixed(1)} / 5 ({stats.count} votos)</p>}
      </div>
    </section>
  );
}
