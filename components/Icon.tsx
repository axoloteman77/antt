// Fuente propia: C=carrito T=papelera S=estrella L=candado B=caja
export default function Icon({ c }: { c: "C" | "T" | "S" | "L" | "B" }) {
  return <span className="hud" aria-hidden="true">{c}</span>;
}
