import type { Metadata } from "next";
import Hero from "@/components/Hero";
import ProductGrid from "@/components/ProductGrid";
import { miniaturas } from "@/lib/data";

export const metadata: Metadata = { title: "Miniaturas" };

export default function Miniaturas() {
  return (
    <>
      <Hero
        title="Miniaturas"
        lead="Réplicas a escala con detalle de coleccionista. Piezas seleccionadas una por una."
        primary={{ href: "#catalogo", label: "Ver catálogo" }}
        secondary={{ href: "/", label: "Volver a tienda" }}
        image={{ src: "/assets/f-22a.jpg", alt: "F-22A · escala de colección", caption: "F-22A · escala de colección" }}
      />
      <ProductGrid
        heading="Colección"
        note="Nombres y precios de ejemplo: edítalos con los tuyos."
        items={miniaturas}
        category="miniaturas"
      />
    </>
  );
}
