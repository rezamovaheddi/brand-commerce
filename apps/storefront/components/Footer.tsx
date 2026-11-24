import React from "react";
import Link from "next/link";
import DermalightLogo from "./DermalightLogo";

export default function Footer() {
  return (
    <footer className="dv-footer">
      <div className="dv-container dv-footer-inner">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <DermalightLogo size="sm" />
            <strong style={{ fontSize: "1.05rem", color: "#1A2254" }}>درماویا | Dermavia Ethereal</strong>
          </div>
          <div style={{ fontSize: "0.88rem", color: "#64748B" }}>تجربه مراقبت پوستی با هویت سینمایی و فروشگاه شفاف</div>
          <small style={{ fontSize: "0.78rem", color: "#94A3B8" }}>این نسخه پیش‌نمایش است؛ اطلاعات تجاری و ادعاهای برند نیازمند تأیید رسمی‌اند.</small>
        </div>
        <nav className="dv-footer-links" aria-label="پیوندهای پایانی">
          <Link href="/">خانه</Link>
          <Link href="/products">محصولات</Link>
          <Link href="/magazine">مجله</Link>
          <Link href="/about">درباره</Link>
          <Link href="/contact">تماس</Link>
          <Link href="/loyalty">باشگاه</Link>
          <Link href="/design-system">سیستم طراحی</Link>
          <Link href="/checkout">تسویه‌حساب</Link>
        </nav>
      </div>
    </footer>
  );
}
