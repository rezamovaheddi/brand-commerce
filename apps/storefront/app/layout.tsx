import type { Metadata } from "next";
import type { ReactNode } from "react";
import Footer from "../components/Footer";
import CartProvider from "../components/cart/CartProvider";
import StorefrontShell from "../components/StorefrontShell";
// Vazirmatn replaced by YekanBakh (local licensed Persian fonts in public/fonts/)
// import "vazirmatn/Round-Dots/misc/UI-Farsi-Digits/Vazirmatn-RD-UI-FD-font-face.css";
import "../styles/tokens.css";
import "../styles/generated-tokens.css";
import "../styles/globals.css";
import "../styles/catalog.css";
import "../styles/catalog-pages.css";
import "../styles/content-pages.css";
import "../styles/mobile-upgrade.css";
import "../styles/responsive-system.css";

export const metadata: Metadata = {
  title: "درمالایت | مرجع تخصصی نقد، بررسی و تامین محصولات درموکازمتیک",
  description:
    "فروشگاه تخصصی درمالایت؛ اصالت ۱۰۰٪ تضمین‌شده، فرمولاسیون‌های علمی و مشاوره پوست.",
  icons: {
    icon: "/images/dermalight_logo.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="font-vazir" style={{ background: "var(--dv-canvas, #F9F7F4)", color: "var(--dv-ink, #1F1A1C)" }}>
        <a href="#main" className="skip-link">پرش به محتوای اصلی</a>
        <CartProvider>
          <StorefrontShell>
            {children}
            <Footer />
          </StorefrontShell>
        </CartProvider>
      </body>
    </html>
  );
}
