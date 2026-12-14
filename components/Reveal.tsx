"use client";

import { useEffect, useRef, useState } from "react";

// Aparece con animación al entrar en pantalla.
export default function Reveal({
  children, delay = 0, className = "", as: Tag = "div", instant = false,
}: { children: React.ReactNode; delay?: number; className?: string; as?: "div" | "article" | "section"; instant?: boolean }) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<"ssr" | "hidden" | "in">("ssr");

  useEffect(() => {
    const el = ref.current;
    if (instant || !el || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("in");
      return;
    }
    const r = el.getBoundingClientRect();
    setState(r.top < innerHeight && r.bottom > 0 ? "in" : "hidden");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setState("in"); io.disconnect(); }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Comp = Tag as React.ElementType;
  return (
    <Comp
      ref={ref}
      className={`reveal ${state === "hidden" ? "is-hidden" : state === "in" ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Comp>
  );
}
