import type { Metadata } from "next";
import RepuestosForm from "@/components/RepuestosForm";

export const metadata: Metadata = { title: "Repuestos" };

export default function Repuestos() {
  return (
    <section>
      <div className="wrap split">
        <div>
          <h1 className="page-title">Repuestos</h1>
          <p>Cuéntanos qué pieza necesitas o qué falla. Adjunta fotos de evidencia y te respondemos con disponibilidad y precio.</p>
        </div>
        <RepuestosForm />
      </div>
    </section>
  );
}
