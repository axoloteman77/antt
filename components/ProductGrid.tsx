"use client";

import Image from "next/image";
import type { Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import Reveal from "./Reveal";
import AddToCart from "./AddToCart";

type Props = { heading: string; note: string; items: Product[]; category: "tienda" | "miniaturas" };

export default function ProductGrid({ heading, note, items, category }: Props) {
  const { custom, remove, admin } = useStore();
  const added = custom.filter((p) => (p.category ?? "tienda") === category);
  // los productos nuevos van primero; los de ejemplo "Próximamente" se ocultan si ya hay productos propios
  const base = added.length ? items.filter((p) => p.tag !== "Próximamente") : items;
  const all = [...added, ...base];

  return (
    <section id="catalogo">
      <div className="wrap">
        <Reveal className="sec-head">
          <h2>{heading}</h2>
          <p>{note}</p>
        </Reveal>
        <div className="grid">
          {all.map((p, i) => (
            <Reveal as="article" className="card" key={p.id} delay={(i % 3) * 90} instant={!!p.custom}>
              <div className={`ph${p.image ? "" : " empty"}`}>
                {p.image ? (
                  p.custom ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt={p.imageAlt ?? p.title} />
                  ) : (
                    <Image src={p.image} alt={p.imageAlt ?? p.title} width={549} height={412} sizes="(max-width: 600px) 100vw, 350px" />
                  )
                ) : (
                  <Image src="/assets/logo.svg" alt="" width={120} height={120} />
                )}
              </div>
              <div className="body">
                <span className="tag">{p.tag}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <div className="price">
                  <strong>{p.price}</strong>
                  <AddToCart id={p.id} title={p.title} />
                </div>
                {p.custom && admin && (
                  <button type="button" className="rm-link" onClick={() => remove(p.id)}>Quitar del catálogo</button>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
