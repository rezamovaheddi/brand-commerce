"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Droplets, FlaskConical, Moon, Sparkles, Sun } from "lucide-react";

interface RoutineStep {
  order: string;
  phase: "صبح" | "شب" | "صبح و شب";
  title: string;
  active: string;
  tip: string;
  query: string;
}

const ROUTINES: Record<
  string,
  { label: string; summary: string; steps: RoutineStep[] }
> = {
  oily: {
    label: "پوست چرب و مستعد جوش",
    summary: "کنترل سبوم، کوچک‌سازی ظاهر منافذ و محافظت مات بدون ایجاد کومدون.",
    steps: [
      {
        order: "گام ۱",
        phase: "صبح و شب",
        title: "پاکسازی ملایم غیرتحریک‌کننده",
        active: "میسلار واتر فاقد الکل با pH 5.5",
        tip: "از شوینده‌های سولفاته خشن که باعث ترشح جبرانی چربی می‌شوند پرهیز کنید.",
        query: "میسلار",
      },
      {
        order: "گام ۲",
        phase: "صبح و شب",
        title: "سرم کنترل چربی و منافذ",
        active: "نیاسینامید ۱۰٪ + زینک PCA ۱٪",
        tip: "۳ تا ۴ قطره روی پوست نیمه‌مرطوب بزنید تا سد دفاعی تقویت شود.",
        query: "نیاسینامید",
      },
      {
        order: "گام ۳",
        phase: "شب",
        title: "لایه‌برداری ملایم (۲ تا ۳ شب در هفته)",
        active: "AHA ملایم + BHA سالیسیلیک اسید ۲٪",
        tip: "در شب‌های استفاده از اسید، از ترکیب هم‌زمان با رتینول خودداری کنید.",
        query: "لایه‌بردار",
      },
      {
        order: "گام ۴",
        phase: "صبح",
        title: "ضدآفتاب فلوئید مات‌کننده SPF50",
        active: "فیلترهای UVA/UVB بدون چربی + نیاسینامید",
        tip: "به اندازه دو بند انگشت ۲۰ دقیقه پیش از خروج و تمدید هر ۳ ساعت.",
        query: "ضد آفتاب",
      },
    ],
  },
  dry: {
    label: "پوست خشک و حساس",
    summary: "بازسازی سد لیپیدی با سرامیدهای ضروری، کاهش التهاب و آبرسانی پیوسته ۲۴ ساعته.",
    steps: [
      {
        order: "گام ۱",
        phase: "صبح و شب",
        title: "پاکسازی بدون برهم‌زدن چربی طبیعی",
        active: "کمپلکس میسلار آرام‌بخش با عصاره خیار",
        tip: "پوست را با آب ولرم (نه داغ) شست‌وشو دهید و با حوله نرم خشک کنید.",
        query: "بایودرما",
      },
      {
        order: "گام ۲",
        phase: "شب",
        title: "لوسیون ترمیم‌کننده سد دفاعی",
        active: "۳ سرامید ضروری + هیالورونیک اسید (MVE)",
        tip: "بلافاصله پس از شست‌وشو روی پوست کمی مرطوب استفاده شود.",
        query: "سراوه",
      },
      {
        order: "گام ۳",
        phase: "صبح و شب",
        title: "بالم مغذی ضدخارش و بازسازنده میکروبیوم",
        active: "شی‌باتر ۲۰٪ + نیاسینامید + اوره ۵٪",
        tip: "برای نواحی بسیار خشک، پوسته‌ریزی یا پس از حمام ایده‌آل است.",
        query: "بالم",
      },
      {
        order: "گام ۴",
        phase: "صبح",
        title: "ضدآفتاب فلوئید بر پایه آب",
        active: "هیالورونیک اسید + ویتامین E آنتی‌اکسیدان",
        tip: "فاقد عطر و مناسب پوست‌های مستعد قرمزی.",
        query: "ایزدین",
      },
    ],
  },
  brightening: {
    label: "روشن‌کننده و ضدلک",
    summary: "یکنواخت‌سازی تناژ پوست، مهار استرس اکسیداتیو و جلوگیری از لک نوری.",
    steps: [
      {
        order: "گام ۱",
        phase: "صبح",
        title: "سرم آنتی‌اکسیدان ویتامین C پایدار",
        active: "ویتامین C ۱۵٪ + فرولیک اسید + ویتامین E",
        tip: "زیر ضدآفتاب اثر محافظتی در برابر رادیکال‌های آزاد را چند برابر می‌کند.",
        query: "ویتامین C",
      },
      {
        order: "گام ۲",
        phase: "صبح",
        title: "محافظت فوق‌بالا در برابر UVA بلندموج",
        active: "فیلتر Mexoryl 400 + آب چشمه حرارتی",
        tip: "مهم‌ترین عامل موفقیت در درمان لک، تمدید منظم ضدآفتاب است.",
        query: "لاروش پوزی",
      },
      {
        order: "گام ۳",
        phase: "شب",
        title: "بازسازی شبانه با سرامید و نیاسینامید",
        active: "نیاسینامید + سرامیدهای بیومیمتیک",
        tip: "به کاهش انتقال ملانین و حفظ آرامش سد پوستی کمک می‌کند.",
        query: "لوسیون شب",
      },
    ],
  },
};

export default function RoutinesPage() {
  const [activeKey, setActiveKey] = useState<string>("oily");
  const current = ROUTINES[activeKey];

  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>روتین‌های تخصصی پوست</span>
      </nav>

      <section
        className="dv-editorial-hero"
        style={{
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid var(--dv-sand, #E8E2DC)",
          borderRadius: 24,
          padding: "clamp(24px, 4vw, 40px)",
          marginBottom: 28,
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <Droplets size={15} color="#5C2E42" aria-hidden="true" />
          <span className="dv-editorial-kicker" style={{ margin: 0, color: "#5C2E42" }}>
            CLINICAL SKINCARE PROTOCOLS
          </span>
        </div>
        <h1 style={{ marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          راهنمای گام‌به‌گام روتین‌های بالینی پوست
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", marginBottom: 22, lineHeight: 1.8 }}>
          نوع پوست یا دغدغه اصلی خود را انتخاب کنید تا ترتیب دقیق مصرف صبح و شب، ترکیبات فعال مؤثر و محصولات متناظر
          درمالایت را ببینید.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {Object.entries(ROUTINES).map(([key, item]) => {
            const active = activeKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveKey(key)}
                className={active ? "dv-pill-btn-primary" : "dv-pill-btn-secondary"}
                style={{
                  background: active ? "var(--dv-plum, #5C2E42)" : "#FFFFFF",
                  borderColor: active ? "var(--dv-plum, #5C2E42)" : "var(--dv-sand, #E8E2DC)",
                  color: active ? "#FFFFFF" : "var(--dv-plum-deep, #3D1F2D)",
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ marginBottom: 24 }}>
        <div
          style={{
            background: "#FBF8F5",
            border: "1px solid var(--dv-sand, #E8E2DC)",
            borderRadius: 20,
            padding: "18px 22px",
            marginBottom: 22,
          }}
        >
          <h2 style={{ marginBottom: 6, color: "var(--dv-plum-deep, #3D1F2D)", fontSize: "1.25rem" }}>
            {current.label}
          </h2>
          <p style={{ color: "var(--dv-muted, #705649)", margin: 0, lineHeight: 1.7 }}>{current.summary}</p>
        </div>

        <div className="dv-resp-grid-2">
          {current.steps.map((step) => {
            const PhaseIcon = step.phase === "صبح" ? Sun : step.phase === "شب" ? Moon : Sparkles;
            return (
              <article
                key={step.order + step.title}
                className="dv-surface-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 16,
                  borderRadius: 24,
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  background: "#FFFFFF",
                  padding: 24,
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      paddingBottom: 12,
                      marginBottom: 14,
                      borderBottom: "1px solid var(--dv-sand, #E8E2DC)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.76rem",
                        fontWeight: 800,
                        color: "var(--dv-plum, #5C2E42)",
                        background: "#FBF8F5",
                        border: "1px solid var(--dv-sand, #E8E2DC)",
                        padding: "4px 12px",
                        borderRadius: 9999,
                      }}
                    >
                      {step.order}
                    </span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "var(--dv-sage, #2B5E4B)",
                      }}
                    >
                      <PhaseIcon size={14} aria-hidden="true" />
                      زمان مصرف: {step.phase}
                    </span>
                  </div>
                  <h3 style={{ marginBottom: 10, color: "var(--dv-plum-deep, #3D1F2D)" }}>{step.title}</h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                      fontSize: "0.86rem",
                      fontWeight: 700,
                      color: "var(--dv-ink, #1F1A1C)",
                      background: "#FBF8F5",
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                      borderRadius: 14,
                      padding: "10px 12px",
                      marginBottom: 10,
                    }}
                  >
                    <FlaskConical size={16} color="#5C2E42" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>ترکیب کلیدی: {step.active}</span>
                  </div>
                  <p
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                      fontSize: "0.85rem",
                      color: "var(--dv-text-secondary, #594F53)",
                      margin: 0,
                      lineHeight: 1.7,
                    }}
                  >
                    <CheckCircle2 size={15} color="#2B5E4B" aria-hidden="true" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{step.tip}</span>
                  </p>
                </div>
                <Link
                  href={`/products?q=${encodeURIComponent(step.query)}`}
                  className="dv-pill-btn-secondary"
                  style={{
                    width: "100%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <span>مشاهده محصولات پیشنهادی این گام</span>
                  <ArrowLeft size={15} aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
