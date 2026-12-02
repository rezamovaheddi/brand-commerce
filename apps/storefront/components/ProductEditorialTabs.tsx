"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Droplets,
  ShieldAlert,
  FlaskConical,
  Award,
  MessageSquare,
  HelpCircle,
} from "lucide-react";

export interface ProductEditorialTabsProps {
  overview: string;
  usage: string;
  cautions: string;
  inciText: string;
  originCountry?: string | null;
  certificatesText?: string;
}

const TABS = [
  { id: "overview", label: "معرفی و خواص", icon: Sparkles },
  { id: "howto", label: "روش مصرف و روتین", icon: Droplets },
  { id: "inci", label: "ترکیبات (INCI)", icon: FlaskConical },
  { id: "cautions", label: "هشدارها و سازگاری", icon: ShieldAlert },
  { id: "certificates", label: "گواهی‌ها و کیفیت", icon: Award },
  { id: "faq", label: "پرسش‌های متداول", icon: HelpCircle },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ProductEditorialTabs({
  overview,
  usage,
  cautions,
  inciText,
  originCountry,
  certificatesText,
}: ProductEditorialTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  return (
    <section
      aria-label="اطلاعات تخصصی محصول"
      style={{
        borderTop: "1px solid var(--dv-line, rgba(112, 86, 73, 0.14))",
        paddingBlock: "36px 48px",
      }}
    >
      {/* Horizontal Pill Tab Bar */}
      <div
        role="tablist"
        aria-label="بخش‌های اطلاعات محصول"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "24px",
        }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 18px",
                borderRadius: "999px",
                border: isActive
                  ? "1px solid var(--dv-action, #5C2E42)"
                  : "1px solid rgba(112, 86, 73, 0.16)",
                background: isActive
                  ? "var(--dv-action, #5C2E42)"
                  : "rgba(255, 255, 255, 0.72)",
                color: isActive ? "#FFFFFF" : "var(--dv-navy, #3D1F2D)",
                fontSize: "0.86rem",
                fontWeight: isActive ? 700 : 600,
                cursor: "pointer",
                transition: "all 180ms ease",
              }}
            >
              <Icon size={15} strokeWidth={2} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated Content Panel */}
      <div
        style={{
          background: "linear-gradient(145deg, #fffdf9 0%, #f8f3ed 100%)",
          border: "1px solid rgba(112, 86, 73, 0.14)",
          borderRadius: "24px",
          padding: "clamp(20px, 3vw, 32px)",
          boxShadow: "0 12px 32px rgba(61, 31, 45, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
          minHeight: "170px",
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {activeTab === "overview" && (
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: "1.08rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
                  معرفی و خواص کلینیکی
                </h3>
                <p style={{ margin: 0, fontSize: "0.94rem", lineHeight: 1.95, color: "var(--dv-muted, #705649)" }}>
                  {overview}
                </p>
              </div>
            )}

            {activeTab === "howto" && (
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: "1.08rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
                  روش مصرف و روتین پیشنهادی
                </h3>
                <p style={{ margin: 0, fontSize: "0.94rem", lineHeight: 1.95, color: "var(--dv-muted, #705649)" }}>
                  {usage}
                </p>
              </div>
            )}

            {activeTab === "inci" && (
              <div>
                <h3 style={{ margin: "0 0 12px", fontSize: "1.08rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
                  ترکیبات کامل (INCI)
                </h3>
                <div
                  dir="ltr"
                  style={{
                    fontFamily: "monospace",
                    fontSize: "0.84rem",
                    color: "var(--dv-ink-soft, #594F53)",
                    lineHeight: 1.8,
                    background: "rgba(255, 255, 255, 0.85)",
                    border: "1px solid rgba(112, 86, 73, 0.14)",
                    padding: "14px 16px",
                    borderRadius: "14px",
                  }}
                >
                  {inciText}
                </div>
                <p style={{ marginTop: "12px", marginBottom: 0, fontSize: "0.84rem", color: "var(--dv-muted, #705649)" }}>
                  {originCountry ? `منشأ و استاندارد: ${originCountry} — ` : ""}
                  فاقد پارابن، اسانس‌های مصنوعی، الکل دناتوره و روغن‌های معدنی مسدودکننده منافذ (Non-Comedogenic).
                </p>
              </div>
            )}

            {activeTab === "cautions" && (
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: "1.08rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
                  هشدارها و سازگاری پوستی
                </h3>
                <p style={{ margin: 0, fontSize: "0.94rem", lineHeight: 1.95, color: "var(--dv-muted, #705649)" }}>
                  {cautions}
                </p>
              </div>
            )}

            {activeTab === "certificates" && (
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: "1.08rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
                  گواهی‌ها و مستندات کیفیت
                </h3>
                <p style={{ margin: 0, fontSize: "0.94rem", lineHeight: 1.95, color: "var(--dv-muted, #705649)" }}>
                  {certificatesText ||
                    "دارای تاییدیه سلامت و اصالت سازمان غذا و دارو (TTAC)، تولیدشده تحت استانداردهای GMP و تست‌شده زیر نظر متخصصان پوست."}
                </p>
              </div>
            )}

            {activeTab === "faq" && (
              <div style={{ display: "grid", gap: "12px" }}>
                <h3 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
                  پرسش‌های متداول
                </h3>
                <div style={{ fontSize: "0.9rem", lineHeight: 1.85, color: "var(--dv-muted, #705649)" }}>
                  <strong style={{ color: "var(--dv-navy, #3D1F2D)" }}>آیا برای پوست‌های حساس مناسب است؟</strong>
                  <p style={{ margin: "4px 0 12px" }}>
                    بله، فرمولاسیون فاقد الکل دناتوره و عطر مصنوعی بوده و با pH فیزیولوژیک پوست سازگار است.
                  </p>
                  <strong style={{ color: "var(--dv-navy, #3D1F2D)" }}>چگونه اصالت محصول را استعلام بگیرم؟</strong>
                  <p style={{ margin: "4px 0 0" }}>
                    تمامی محصولات دارای برچسب اصالت و شناسه رهگیری معتبر هستند که پیش از ارسال کنترل می‌شوند.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
