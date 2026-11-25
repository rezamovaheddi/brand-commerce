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
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--dv-surface, #EFE5DE)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                color: "var(--dv-action, #7A4B60)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </span>
            <div>
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>فرمولاسیون گیاهی و بالینی</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>فاقد پارابن، سولفات و عطرهای مصنوعی</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--dv-surface, #EFE5DE)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                color: "var(--dv-navy, #172343)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 18h8" />
                <path d="M3 22h18" />
                <path d="M14 22a7 7 0 1 0 0-14h-1" />
                <path d="M9 14h2" />
                <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
                <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
              </svg>
            </span>
            <div>
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>تأییدیه تست درماتولوژیک</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>غیرکومدون‌زا و مناسب حساس‌ترین پوست‌ها</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--dv-surface, #EFE5DE)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                color: "var(--dv-navy, #172343)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="2" x2="22" y1="12" y2="12" />
                <line x1="12" x2="12" y1="2" y2="22" />
                <path d="m20 16-4-4 4-4" />
                <path d="m4 8 4 4-4 4" />
                <path d="m16 4-4 4-4-4" />
                <path d="m8 20 4-4 4 4" />
              </svg>
            </span>
            <div>
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>حفظ زنجیره سرد و کیفیت</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>انبارداری استاندارد و ارسال با کنترل دما</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--dv-surface, #EFE5DE)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                color: "var(--dv-action, #7A4B60)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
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
                  پنل کاربری و پروفایل مشتری
                </Link>
              </li>
              <li>
                <Link href="/orders" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  پیگیری سریع سفارش و فاکتور
                </Link>
              </li>
              <li>
                <Link href="/b2b/portal" className="dermalight-footer-link" style={{ color: "var(--dv-action, #7A4B60)", fontSize: "0.88rem", fontWeight: 600, letterSpacing: 0 }}>
                  پورتال اعضای سازمانی، استعلام و B2B
                </Link>
              </li>
              <li>
                <Link href="/b2b/apply" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  درخواست نمایندگی و پخش مویرگی
                </Link>
              </li>
              <li>
                <Link href="/support" className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #584A3E)", fontSize: "0.88rem", letterSpacing: 0 }}>
                  پشتیبانی و تیکت CRM
                </Link>
              </li>
              <li>
                <Link href="/admin" className="dermalight-footer-link" style={{ color: "var(--dv-navy, #172343)", fontSize: "0.86rem", fontWeight: 600, letterSpacing: 0 }}>
                  کنسول عملیات ERP و انبار
                </Link>
              </li>
              <li>
                <Link href="/admin/governance" className="dermalight-footer-link" style={{ color: "var(--dv-navy, #172343)", fontSize: "0.86rem", fontWeight: 600, letterSpacing: 0 }}>
                  سیستم CMS و حاکمیت بالینی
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
                <span
                  style={{
                    color: "var(--dv-action, #7A4B60)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <span style={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", lineHeight: 1.6, letterSpacing: 0 }}>
                  تهران، خیابان ولیعصر، نرسیده به پارک ساعی، برج سرو ساعی، طبقه ۸
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    color: "var(--dv-action, #7A4B60)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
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
                <span
                  style={{
                    color: "var(--dv-action, #7A4B60)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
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
            © ۱۴۰۳ تمامی حقوق مادی و معنوی متعلق به درمالایت (DERMALIGHT) است.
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
