"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useStore } from "@/lib/store";

// Reduce la foto para que quepa en el almacenamiento del navegador.
function resize(file: File, max = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("img")); };
    img.src = url;
  });
}

export default function ProductForm() {
  const { add, custom, remove, ready } = useStore();
  const formRef = useRef<HTMLFormElement>(null);
  const [photo, setPhoto] = useState<string>("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string; href?: string; where?: string } | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return setPhoto("");
    try { setPhoto(await resize(f)); setMsg(null); }
    catch { setPhoto(""); setMsg({ kind: "err", text: "No se pudo leer esa imagen." }); }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const form = e.currentTarget;
    const title = String(d.get("title")).trim();
    const miniatura = d.get("category") === "miniaturas";
    const okSaved = await add({
      title,
      category: miniatura ? "miniaturas" : "tienda",
      tag: String(d.get("tag")).trim() || "Nuevo",
      price: `$ ${String(d.get("price")).replace(/[^0-9.,]/g, "") || "0"}`,
      description: String(d.get("description")).trim(),
      stock: Math.max(0, Math.floor(Number(d.get("stock")) || 0)),
      image: photo || undefined,
      imageAlt: title,
    });
    if (!okSaved) return setMsg({ kind: "err", text: "No se pudo guardar. Vuelve a iniciar sesión." });
    form.reset();
    setPhoto("");
    setMsg({ kind: "ok", text: `“${title}” añadido a ${miniatura ? "Miniaturas" : "Tienda"}.`, href: miniatura ? "/miniaturas#catalogo" : "/#catalogo", where: miniatura ? "Ver en Miniaturas" : "Ver en Tienda" });
  }

  return (
    <>
      <form ref={formRef} className="stack" onSubmit={onSubmit}>
        <label htmlFor="title">Nombre
          <input className="form-control" id="title" name="title" required maxLength={60} placeholder="Ej. Audífonos Pro" />
        </label>
        <div className="row2">
          <label htmlFor="category">Sección
            <select className="form-control" id="category" name="category" defaultValue="tienda">
              <option value="tienda">Tienda</option>
              <option value="miniaturas">Miniaturas</option>
            </select>
          </label>
          <label htmlFor="price">Precio
            <span className="money">
              <span className="sym" aria-hidden="true">$</span>
              <input
                className="form-control"
                id="price"
                name="price"
                inputMode="decimal"
                placeholder="120"
                maxLength={12}
                pattern="[0-9]*[.,]?[0-9]{0,2}"
                onChange={(e) => { e.target.value = e.target.value.replace(/[^0-9.,]/g, ""); }}
              />
            </span>
          </label>
        </div>
        <div className="row2">
          <label htmlFor="tag">Etiqueta
            <input className="form-control" id="tag" name="tag" placeholder="Nuevo, Oferta, Aviación…" maxLength={24} />
          </label>
          <label htmlFor="stock">Stock (unidades)
            <input className="form-control" id="stock" name="stock" type="number" min={0} max={99999} step={1} defaultValue={1} required />
          </label>
        </div>
        <label htmlFor="description">Descripción
          <textarea className="form-control" id="description" name="description" rows={4} required maxLength={400} />
        </label>
        <label htmlFor="foto">Foto
          <input className="form-control" type="file" id="foto" accept="image/*" onChange={onFile} />
        </label>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="preview" src={photo} alt="Vista previa de la foto" />
        )}
        <button type="submit" className="btn">Añadir producto</button>
        {msg && (
          <p className={msg.kind === "ok" ? "ok" : "ok err"} role="status">
            {msg.text} {msg.href && <Link href={msg.href} className="ok-link">{msg.where} →</Link>}
          </p>
        )}
      </form>

      {ready && custom.length > 0 && (
        <div className="added">
          <h2>Tus productos</h2>
          <ul>
            {custom.map((p) => (
              <li key={p.id}>
                {p.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image} alt="" />}
                <span>{p.title}<small>{p.category === "miniaturas" ? "Miniaturas" : "Tienda"} · {p.price} · stock {p.stock ?? 0}</small></span>
                <button type="button" className="btn ghost" onClick={() => remove(p.id)}>Quitar</button>
              </li>
            ))}
          </ul>
          <p><Link href="/#catalogo">Ver Tienda</Link> · <Link href="/miniaturas#catalogo">Ver Miniaturas</Link></p>
        </div>
      )}
    </>
  );
}
