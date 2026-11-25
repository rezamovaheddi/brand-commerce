import React from "react";
import Link from "next/link";
import DermalightLogo from "./DermalightLogo";

export default function Footer() {
  return (
    <footer
      className="dermalight-footer"
      style={{
        background: "var(--dv-paper, #FAF7F3)",
        borderTop: "1px solid var(--dv-sand, #D8C8BC)",
        paddingTop: "clamp(48px, 6vw, 72px)",
        paddingBottom: "36px",
        width: "100%",
        position: "relative",
        zIndex: 10,
      }}
    >
      <div className="container" style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 24px" }}>
        {/* Top Trust Badges */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 20,
            paddingBottom: 36,
            marginBottom: 44,
            borderBottom: "1px solid var(--dv-line, rgba(70, 52, 31, 0.14))",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: "1.8rem" }}>🌿</span>
            <div>
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>فرمولاسیون گیاهی و بالینی</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>فاقد پارابن، سولفات و عطرهای مصنوعی</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: "1.8rem" }}>🔬</span>
            <div>
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>تأییدیه تست درماتولوژیک</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>غیرکومدون‌زا و مناسب حساس‌ترین پوست‌ها</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: "1.8rem" }}>❄️</span>
            <div>
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>حفظ زنجیره سرد و کیفیت</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>انبارداری استاندارد و ارسال با کنترل دما</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: "1.8rem" }}>✨</span>
            <div>
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>ضمانت اصالت و بچ نامبر</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>رهگیری داسیه بهداشتی و برچسب اصالت TTAC</span>
            </div>
          </div>
        </div>

        {/* 4 Columns Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "clamp(32px, 4vw, 48px)",
            marginBottom: "clamp(40px, 5vw, 56px)",
          }}
        >
          {/* Column 1: Brand Info */}
          <div>
            <div style={{ marginBottom: 16 }}>
              <DermalightLogo size="md" />
            </div>

            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--dv-ink-soft, #584A3E)",
                lineHeight: 1.8,
                letterSpacing: 0,
                marginBottom: 20,
                maxWidth: "280px",
              }}
            >
              مرجع تخصصی نقد، بررسی و تامین محصولات درموکازمتیک در ایران. مراقبت علمی، شفافیت در ترکیبات و سلامت پایدار پوست.
            </p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "var(--dv-rose-mist, #F2DDE6)",
                  color: "var(--dv-action, #7A4B60)",
                  fontSize: "0.74rem",
                  fontWeight: 600,
                  letterSpacing: 0,
                  border: "1px solid rgba(122, 75, 96, 0.25)",
                }}
              >
                گواهی Cruelty-Free
              </span>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "var(--dv-success-bg, #EFF8F3)",
                  color: "var(--dv-success, #276749)",
                  fontSize: "0.74rem",
                  fontWeight: 600,
                  letterSpacing: 0,
                  border: "1px solid rgba(39, 103, 73, 0.22)",
                }}
              >
                ۱۰۰٪ وگان
              </span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--dv-navy, #172343)",
                letterSpacing: 0,
                marginBottom: 16,
              }}
            >
              دسترسی سریع
            </h4>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <li>
                <Link href="/products" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  کاتالوگ کامل محصولات
                </Link>
              </li>
              <li>
                <Link href="/magazine" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  مجله علمی درماتولوژی
                </Link>
              </li>
              <li>
                <Link href="/loyalty" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  باشگاه مشتریان VIP مروارید
                </Link>
              </li>
              <li>
                <Link href="/compare" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  میز مقایسه فرمولاسیون
                </Link>
              </li>
              <li>
                <Link href="/design-system" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  نظام طراحی زنده (DTCG Tokens)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Service & B2B */}
          <div>
            <h4
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--dv-navy, #172343)",
                letterSpacing: 0,
                marginBottom: 16,
              }}
            >
              خدمات و پورتال سازمانی
            </h4>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <li>
                <Link href="/account" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  حساب کاربری و پیگیری سفارش
                </Link>
              </li>
              <li>
                <Link href="/b2b/portal" className="dermalight-footer-link" style={{ color: "var(--dv-action, #7A4B60)", fontSize: "0.88rem", fontWeight: 600, letterSpacing: 0 }}>
                  پورتال اعضای سازمانی و B2B
                </Link>
              </li>
              <li>
                <Link href="/b2b/apply" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  درخواست نمایندگی و پخش مویرگی
                </Link>
              </li>
              <li>
                <Link href="/b2b/rfq" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  استعلام قیمت عمده و سفارش OEM
                </Link>
              </li>
              <li>
                <Link href="/support" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  پشتیبانی و تیکت CRM
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h4
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--dv-navy, #172343)",
                letterSpacing: 0,
                marginBottom: 16,
              }}
            >
              ارتباط با درمالایت
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <span style={{ color: "var(--dv-action, #7A4B60)", fontSize: "1.1rem" }}>📍</span>
                <span style={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", lineHeight: 1.6, letterSpacing: 0 }}>
                  تهران، خیابان ولیعصر، نرسیده به پارک ساعی، برج سرو ساعی، طبقه ۸
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "var(--dv-action, #7A4B60)", fontSize: "1.1rem" }}>📞</span>
                <a
                  href="tel:02188990022"
                  style={{
                    color: "var(--dv-navy, #172343)",
                    fontSize: "0.92rem",
                    fontWeight: 600,
                    direction: "ltr",
                  }}
                >
                  ۰۲۱-۸۸۹۹۰۰۲۲
                </a>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "var(--dv-action, #7A4B60)", fontSize: "1.1rem" }}>✉️</span>
                <a
                  href="mailto:info@dermalight.ir"
                  style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", direction: "ltr" }}
                >
                  info@dermalight.ir
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright and Trust Badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
            paddingTop: 24,
            borderTop: "1px solid var(--dv-line, rgba(70, 52, 31, 0.14))",
          }}
        >
          {/* Copyright */}
          <span
            style={{
              fontSize: "0.82rem",
              color: "var(--dv-muted, #705649)",
              letterSpacing: 0,
            }}
          >
            © ۱۴۰۳ تمامی حقوق مادی و معنوی متعلق به درمالایت (Dermalight) است.
          </span>

          {/* Trust Badges */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div
              style={{
                padding: "6px 14px",
                borderRadius: 10,
                background: "var(--dv-surface, #EFE5DE)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                fontSize: "0.74rem",
                color: "var(--dv-ink-soft, #584A3E)",
                fontWeight: 600,
                letterSpacing: 0,
              }}
            >
              نماد اعتماد الکترونیکی (اینماد)
            </div>
            <div
              style={{
                padding: "6px 14px",
                borderRadius: 10,
                background: "var(--dv-surface, #EFE5DE)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                fontSize: "0.74rem",
                color: "var(--dv-ink-soft, #584A3E)",
                fontWeight: 600,
                letterSpacing: 0,
              }}
            >
              نشان ملی ثبت (ساماندهی)
            </div>
            <div
              style={{
                padding: "6px 14px",
                borderRadius: 10,
                background: "var(--dv-surface, #EFE5DE)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                fontSize: "0.74rem",
                color: "var(--dv-ink-soft, #584A3E)",
                fontWeight: 600,
                letterSpacing: 0,
              }}
            >
              اصالت دارو و تجهیزات TTAC
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
