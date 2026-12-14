import type { Metadata } from "next";
import { Anton_SC } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { StoreProvider } from "@/lib/store";
import { CartProvider } from "@/lib/cart";
import { OrdersProvider } from "@/lib/orders";

const anton = Anton_SC({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Tienda · MESA FACILITY", template: "%s · MESA FACILITY" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-bs-theme="dark" className={anton.variable}>
      <body>
        <StoreProvider>
          <CartProvider>
          <OrdersProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </OrdersProvider>
        </CartProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
