"use client";

import { useState } from "react";
import Dashboard from "@/components/Dashboard";
import ProductForm from "@/components/ProductForm";
import Icon from "@/components/Icon";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { useOrders } from "@/lib/orders";

export default function DashboardPage() {
  const { admin, ready, reload } = useStore();
  const { reload: reloadOrders } = useOrders();
  const [error, setError] = useState(false);
  const refresh = () => Promise.all([reload(), reloadOrders()]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const ok = await api("login", { user: d.get("user"), pass: d.get("pass") });
    setError(!ok);
    if (ok) await refresh();
  }

  if (!ready) return <section><div className="wrap">Cargando…</div></section>;

  if (!admin) return (
    <section>
      <div className="wrap" style={{ maxWidth: 420 }}>
        <h1 className="page-title"><Icon c="L" /> Acceso</h1>
        <form className="stack" onSubmit={login} style={{ marginTop: 24 }}>
          <label>Usuario<input className="form-control" name="user" required autoComplete="username" /></label>
          <label>Contraseña<input className="form-control" name="pass" type="password" required autoComplete="current-password" /></label>
          <button className="btn" type="submit">Entrar</button>
          {error && <p className="ok err" role="alert">Usuario o contraseña incorrectos.</p>}
        </form>
      </div>
    </section>
  );

  return (
    <section>
      <div className="wrap">
        <div className="dash-tools" style={{ marginBottom: 28 }}>
          <h1 className="page-title">Dashboard</h1>
          <button type="button" className="btn ghost" onClick={async () => { await api("logout"); await refresh(); }}>Salir</button>
        </div>
        <Dashboard />
        <h2 style={{ margin: "48px 0 20px" }}><Icon c="B" /> Añadir producto</h2>
        <div style={{ maxWidth: 680 }}><ProductForm /></div>
      </div>
    </section>
  );
}
