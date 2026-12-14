import type { Metadata } from "next";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "Carrito" };

export default function Carrito() {
  return (
    <section>
      <div className="wrap" style={{ maxWidth: 820 }}>
        <h1 className="page-title rise" style={{ marginBottom: 28 }}>Carrito</h1>
        <CartView />
      </div>
    </section>
  );
}
