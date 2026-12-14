"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navLinks } from "@/lib/data";
import Icon from "./Icon";
import { useCart } from "@/lib/cart";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const current = navLinks.find((l) => l.href === pathname) ?? navLinks[0];

  return (
    <header>
      <nav className="navbar navbar-expand-lg" aria-label="Principal">
        <div className="wrap">
          <Link className="navbar-brand" href="/">
            <Image src="/assets/logo.svg" alt="" width={42} height={42} priority />
            <span className="brand-name">Mesa Facility</span>
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            aria-controls="menu"
            aria-expanded={open}
            aria-label="Abrir menú"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className={`navbar-collapse collapse${open ? " show" : ""}`} id="menu">
            <ul className="navbar-nav">
              {navLinks.map((l) => {
                const active = l.href === pathname;
                return (
                  <li className="nav-item" key={l.href}>
                    <Link
                      className={`nav-link${active ? " active" : ""}`}
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
              <li className="nav-item">
                <Link
                  className={`nav-link cart-link${pathname === "/carrito" ? " active" : ""}`}
                  href="/carrito"
                  aria-label={`Carrito, ${count} artículos`}
                  onClick={() => setOpen(false)}
                >
                  <Icon c="C" /> Carrito
                  {count > 0 && <span className="badge-cart" key={count}>{count}</span>}
                </Link>
              </li>
            </ul>
            <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
              <input className="form-control" type="search" placeholder={current.placeholder} aria-label="Buscar" />
              <button className="btn" type="submit">Buscar</button>
            </form>
          </div>
        </div>
      </nav>
    </header>
  );
}
