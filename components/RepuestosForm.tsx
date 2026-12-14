"use client";

import { useState } from "react";

// Muestra confirmación (conectar a correo/servidor después, p. ej. con una Route Handler o Server Action)
export default function RepuestosForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <label htmlFor="email">
        Dirección email
        <input type="email" className="form-control" id="email" placeholder="nombre@correo.com" required autoComplete="email" />
      </label>
      <label htmlFor="desc">
        Describa su problema o lista de piezas
        <textarea className="form-control" id="desc" rows={4} required />
      </label>
      <label htmlFor="fotos">
        Fotos de evidencia
        <input className="form-control" type="file" id="fotos" accept="image/*" multiple />
      </label>
      <button type="submit" className="btn">Subir</button>
      {sent && (
        <p className="ok" role="status">
          Solicitud preparada. Conecta este formulario a tu correo para recibirla.
        </p>
      )}
    </form>
  );
}
