"use client";

import React from "react";
import Link from "next/link";
import DermalightLogo from "./DermalightLogo";
import { useCms } from "./CmsContext";

export default function Footer() {
  const { menus, blocks } = useCms();
  const contactInfo = blocks["contact.info"] as
    | { phone?: string; email?: string; addressFa?: string }
    | undefined;
  // Storefront footer is customer-facing only: backoffice tools (/admin, /design-system)
  // are never rendered here, regardless of whether menus come from CMS or fallback.
  const isStaffHref = (href: string) => href.startsWith("/admin") || href.startsWith("/design-system");
  const shopLinks =
    menus.footerShop.length > 0
      ? menus.footerShop.filter((m) => !isStaffHref(m.href)).map((m) => ({ href: m.href, label: m.labelFa }))
      : [
          { href: "/products", label: "کاتالوگ کامل محصولات" },
          { href: "/magazine", label: "مجله علمی درماتولوژی" },
          { href: "/loyalty", label: "باشگاه مشتریان درمالایت" },
          { href: "/compare", label: "میز مقایسه فرمولاسیون" },
        ];
  const serviceLinksRaw =
    [...menus.footerCompany, ...menus.footerPanel].length > 0
      ? [...menus.footerCompany, ...menus.footerPanel].map((m) => ({ href: m.href, label: m.labelFa }))
      : [
          { href: "/account", label: "پنل کاربری و پروفایل مشتری" },
          { href: "/orders", label: "پیگیری سریع سفارش و فاکتور" },
          { href: "/b2b/portal", label: "پورتال اعضای سازمانی، استعلام و B2B" },
          { href: "/b2b/apply", label: "درخواست نمایندگی و پخش مویرگی" },
          { href: "/support", label: "پشتیبانی و ثبت تیکت" },
        ];
  const serviceLinks = serviceLinksRaw.filter((item) => !isStaffHref(item.href));
  const jalaliYear = new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(new Date());
  return (
    <footer
      className="dermalight-footer"
      style={{
        background: "var(--dv-paper, #FFFFFF)",
        borderTop: "1px solid var(--dv-sand, #E8E2DC)",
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
            borderBottom: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--dv-surface, #F2EEE9)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                color: "var(--dv-action, #5C2E42)",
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
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #3D1F2D)", letterSpacing: 0 }}>فرمولاسیون گیاهی و بالینی</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>فاقد پارابن، سولفات و عطرهای مصنوعی</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--dv-surface, #F2EEE9)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                color: "var(--dv-navy, #3D1F2D)",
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
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #3D1F2D)", letterSpacing: 0 }}>تأییدیه تست درماتولوژیک</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>غیرکومدون‌زا و مناسب حساس‌ترین پوست‌ها</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--dv-surface, #F2EEE9)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                color: "var(--dv-navy, #3D1F2D)",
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
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #3D1F2D)", letterSpacing: 0 }}>حفظ زنجیره سرد و کیفیت</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", letterSpacing: 0 }}>انبارداری استاندارد و ارسال با کنترل دما</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--dv-surface, #F2EEE9)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                color: "var(--dv-action, #5C2E42)",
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
              <strong style={{ display: "block", fontSize: "0.95rem", color: "var(--dv-navy, #3D1F2D)", letterSpacing: 0 }}>ضمانت اصالت و بچ نامبر</strong>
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
                color: "var(--dv-ink-soft, #594F53)",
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
                  background: "var(--dv-rose-mist, #F6EFF2)",
                  color: "var(--dv-action, #5C2E42)",
                  fontSize: "0.74rem",
                  fontWeight: 600,
                  letterSpacing: 0,
                  border: "1px solid rgba(92, 46, 66, 0.25)",
                }}
              >
                گواهی Cruelty-Free
              </span>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "var(--dv-success-bg, #EBF3EF)",
                  color: "var(--dv-success, #2B5E4B)",
                  fontSize: "0.74rem",
                  fontWeight: 600,
                  letterSpacing: 0,
                  border: "1px solid rgba(43, 94, 75, 0.22)",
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
                color: "var(--dv-navy, #3D1F2D)",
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
              {shopLinks.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link href={item.href} className="dermalight-footer-link" style={{ color: "var(--dv-ink-soft, #594F53)", fontSize: "0.88rem", letterSpacing: 0, display: "inline-flex", alignItems: "center", minHeight: 44 }}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Service & B2B */}
          <div>
            <h4
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--dv-navy, #3D1F2D)",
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
              {serviceLinks.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={item.href}
                    className="dermalight-footer-link"
                    style={{
                      color: "var(--dv-ink-soft, #594F53)",
                      fontSize: "0.88rem",
                      fontWeight: item.href.startsWith("/b2b") ? 600 : 400,
                      letterSpacing: 0,
                      display: "inline-flex",
                      alignItems: "center",
                      minHeight: 44,
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h4
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--dv-navy, #3D1F2D)",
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
                    color: "var(--dv-action, #5C2E42)",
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
                  {contactInfo?.addressFa ?? "تهران، خیابان ولیعصر، نرسیده به پارک ساعی، برج سرو ساعی، طبقه ۸"}
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    color: "var(--dv-action, #5C2E42)",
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
                  href={`tel:${(contactInfo?.phone ?? "02188990022").replace(/[^0-9+]/g, "")}`}
                  style={{
                    color: "var(--dv-navy, #3D1F2D)",
                    fontSize: "0.92rem",
                    fontWeight: 600,
                    direction: "ltr",
                  }}
                >
                  {contactInfo?.phone ?? "۰۲۱-۸۸۹۹۰۰۲۲"}
                </a>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    color: "var(--dv-action, #5C2E42)",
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
                  href={`mailto:${contactInfo?.email ?? "info@dermalight.ir"}`}
                  style={{ color: "var(--dv-ink-soft, #594F53)", fontSize: "0.88rem", direction: "ltr" }}
                >
                  {contactInfo?.email ?? "info@dermalight.ir"}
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
            borderTop: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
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
            © {jalaliYear} تمامی حقوق مادی و معنوی متعلق به درمالایت (DERMALIGHT) است.
          </span>

          {/* Trust Badges */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div
              style={{
                padding: "6px 14px",
                borderRadius: 10,
                background: "var(--dv-surface, #F2EEE9)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                fontSize: "0.74rem",
                color: "var(--dv-ink-soft, #594F53)",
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
                background: "var(--dv-surface, #F2EEE9)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                fontSize: "0.74rem",
                color: "var(--dv-ink-soft, #594F53)",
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
                background: "var(--dv-surface, #F2EEE9)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                fontSize: "0.74rem",
                color: "var(--dv-ink-soft, #594F53)",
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
