import Hero from "@/components/Hero";
import ProductGrid from "@/components/ProductGrid";
import { productos } from "@/lib/data";

export default function Tienda() {
  return (
    <>
      <Hero
        title="Tienda Mesa Facility"
        lead="Equipos y accesorios revisados antes del envío. Elige un producto y te asesoramos sin compromiso."
        primary={{ href: "#catalogo", label: "Ver catálogo" }}
        secondary={{ href: "/repuestos", label: "Pedir repuestos" }}
        image={{ src: "/assets/destacado.jpg", alt: "Destacado de la semana", caption: "Destacado de la semana" }}
      />
      <ProductGrid
        heading="Productos"
        note="Los precios y nombres son de ejemplo: reemplázalos con los tuyos."
        items={productos}
        category="tienda"
      />
    </>
  );
}
