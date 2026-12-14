export type Product = {
  id: string;
  title: string;
  tag: string;
  description: string;
  price: string;
  image?: string;
  imageAlt?: string;
  category?: "tienda" | "miniaturas";
  custom?: boolean;
  stock?: number;
};

const DESC = "Descripción breve del producto. Edita este texto con los datos reales.";

export const productos: Product[] = [
  { id: "p1", title: "Producto 01", tag: "Destacado", description: DESC, price: "$ 00", image: "/assets/destacado.jpg", imageAlt: "Producto 01", stock: 12 },
  ...[2, 3, 4, 5, 6].map((n) => ({
    id: `p${n}`, title: `Producto 0${n}`, tag: "Próximamente", description: DESC, price: "$ 00",
  })),
];

export const miniaturas: Product[] = [
  { id: "m1", title: "F-22A Raptor", tag: "Aviación", description: DESC, price: "$ 00", image: "/assets/f-22a.jpg", imageAlt: "F-22A Raptor", stock: 5 },
  ...[2, 3, 4, 5, 6].map((n) => ({
    id: `m${n}`, title: `Miniatura 0${n}`, tag: "Próximamente", description: DESC, price: "$ 00",
  })),
];

export const navLinks = [
  { href: "/", label: "Tienda", placeholder: "EONES" },
  { href: "/miniaturas", label: "Miniaturas", placeholder: "SU-27" },
  { href: "/repuestos", label: "Repuestos", placeholder: "PIEZA" },
  { href: "/calificar", label: "Calificar", placeholder: "OPINIÓN" },
] as const;

export const bandItems = ["Envío rápido", "Revisión previa", "Garantía", "Soporte"];
