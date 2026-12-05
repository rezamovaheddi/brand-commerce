"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  FlaskConical,
  HeartHandshake,
  Leaf,
  Microscope,
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
} from "lucide-react";
import { useCms } from "../../components/CmsContext";

interface TimelineStep {
  step: string;
  stage: string;
  title: string;
  heading: string;
  description: string;
  status: string;
}

const TIMELINE_STEPS: TimelineStep[] = [
  {
    step: "گام ۰۱",
    stage: "STAGE 01 • PROBLEM DEFINITION",
    title: "تحلیل نیاز بالینی پوست",
    heading: "شناسایی نیازهای فیزیولوژیک پوست حساس",
    description:
      "ارزیابی شکاف‌های روتین‌های رایج، تعیین محدودیت‌های مجاز pH و حذف مواد محرک، الکل‌های خشک‌کننده و عطرهای مصنوعی از سبد فرمولاسیون.",
    status: "استاندارد پایه‌ی تدوین فرمولاسیون درمالایت",
  },
  {
    step: "گام ۰۲",
    stage: "STAGE 02 • CLEANROOM R&D",
    title: "طراحی فرمول در اتاق تمیز",
    heading: "توسعه و هم‌افزایی مولکولی در شرایط کنترل‌شده",
    description:
      "انتخاب مواد مؤثره با گرید دارویی شامل پپتیدها، سرامیدهای بیومیمتیک و هیالورونیک چندوزنی با رعایت پایداری شیمیایی در pH فیزیولوژیک ۵.۵.",
    status: "انطباق با پروتکل‌های تولید Cleanroom ISO 22716",
  },
  {
    step: "گام ۰۳",
    stage: "STAGE 03 • SAFETY & PATCH TEST",
    title: "آزمون پایداری و پچ‌تست",
    heading: "ارزیابی استرس حرارتی و سازگاری پوستی",
    description:
      "پایش ۴۵ روزه در شرایط دمایی متفاوت، سنجش پایداری میکروبی و انجام تست تحریکی روی داوطلبان با پوست واکنش‌پذیر و مستعد قرمزی.",
    status: "مستندسازی کامل در سامانه حاکمیت بالینی (CMS Governance)",
  },
  {
    step: "گام ۰۴",
    stage: "STAGE 04 • COLD-CHAIN LOGISTICS",
    title: "بسته‌بندی ایزوله و رهگیری",
    heading: "محافظت نوری، پلمپ و زنجیره سرد ارسال",
    description:
      "استفاده از ظروف محافظت‌شده در برابر UV و پمپ‌های Airless، اختصاص کد بچ منحصربه‌فرد و کنترل دما از انبار مرکزی تا تحویل به مشتری.",
    status: "پشتیبانی‌شده با برچسب اصالت و ممیزی مداوم بچ‌ها",
  },
];

const LAB_STANDARDS = [
  {
    id: "iso",
    title: "استاندارد تولید ISO 22716 (GMP)",
    badge: "گواهی فرآیند",
    summary: "کنترل مستمر خلوص آب، شرایط دما، هوای فیلترشده و بهداشت بسته‌بندی در تمام خطوط تولید.",
    metrics: ["کنترل بچ‌به‌بچ مواد اولیه", "ممنوعیت پارابن و سولفات", "مستندسازی دیجیتال زنجیره تامین"],
  },
  {
    id: "cold",
    title: "انبارداری کنترل‌دما و زنجیره سرد",
    badge: "نگهداری فعال",
    summary: "سرم‌های پپتیدی، ویتامین C و اکتیوهای حساس تا لحظه ارسال در انبار ایزوله نگهداری می‌شوند.",
    metrics: ["سنسور لحظه‌ای دما", "پلمپ حرارتی بسته‌های ارسالی", "ارسال اکسپرس با اولویت اکتیوها"],
  },
  {
    id: "trace",
    title: "شفافیت INCI و ردیابی بچ",
    badge: "حاکمیت شواهد",
    summary: "فهرست کامل ترکیبات، بچ‌نامبر فعال و تاریخ انقضا در سامانه حاکمیتی ثبت و بازبینی می‌شوند.",
    metrics: ["تطبیق بچ در سامانه حاکمیت", "مکانیزم خودکار توقف فروش در صورت انقضا", "دسترسی کامل به داده‌های آزمایشگاهی"],
  },
];

export default function AboutPage() {
  const { blocks } = useCms();
  const aboutStory = blocks["about.story"] as { heroTitleFa?: string; heroLeadFa?: string; labCityFa?: string } | undefined;
  const [activeStep, setActiveStep] = useState(0);
  const [activeStandard, setActiveStandard] = useState(LAB_STANDARDS[0].id);
  const currentStep = TIMELINE_STEPS[activeStep];
  const currentStandard = LAB_STANDARDS.find((s) => s.id === activeStandard) ?? LAB_STANDARDS[0];

  return (
    <div className="dv-container dv-content-page dv-about-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">درباره درمالایت</span>
      </nav>

      {/* Hero */}
      <section
        className="dv-about-hero"
        style={{
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid rgba(61, 31, 45, 0.1)",
          borderRadius: 24,
        }}
      >
        <div className="dv-about-copy">
          <span className="dv-section-kicker">{aboutStory?.labCityFa || "THE DERMALIGHT PHILOSOPHY"}</span>
          <h1>{aboutStory?.heroTitleFa || "زیباییِ پایدار، با شفافیت در جزئیات علمی"}</h1>
          <p>
            {aboutStory?.heroLeadFa ||
              "درمالایت (DERMALIGHT) با تکیه بر رویکرد درموکازمتیک مبتنی بر شواهد شکل گرفته است؛ جایی که هر فرمولاسیون پیش از عرضه، از فیلتر سخت‌گیرانه سازگاری پوستی، شفافیت INCI و استانداردهای کلین‌روم عبور می‌کند."}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link className="dv-primary-btn" href="/products" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span>مشاهده کاتالوگ محصولات</span>
              <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <Link className="dv-outline-btn" href="/design-system">
              مشاهده نظام طراحی
            </Link>
          </div>
        </div>
        <div className="dv-about-seal" aria-label="نشان رسمی درمالایت">
          <Sparkles size={22} strokeWidth={1.6} aria-hidden="true" />
          <strong>DERMALIGHT</strong>
          <small>CLINICAL LUXURY LAB</small>
          <i />
        </div>
      </section>

      {/* 5 Pillars */}
      <section className="dv-about-pillars" aria-labelledby="aboutPillarsTitle">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">OUR PRINCIPLES</span>
            <h2 id="aboutPillarsTitle">پنج ستون اعتماد درمالایت</h2>
          </div>
          <p>استانداردهای غیرقابل‌مصالحه‌ای که تمامی فرآیندهای تحقیق، فرمولاسیون و پشتیبانی مشتریان درمالایت را هدایت می‌کنند.</p>
        </div>
        <div className="dv-pillar-grid">
          <article className="dv-pillar-card" style={{ borderRadius: 24, border: "1px solid rgba(61, 31, 45, 0.1)", background: "#FBF8F5" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Microscope size={16} strokeWidth={1.8} aria-hidden="true" />
              ۰۱
            </span>
            <h3>علم قبل از تبلیغ</h3>
            <p>انتخاب ترکیبات فعال با تکیه بر غلظت‌های بهینه و پژوهش‌های مستند درماتولوژی، به دور از ادعاهای اغراق‌آمیز.</p>
            <small>وضعیت: ممیزی مستمر شواهد</small>
          </article>
          <article className="dv-pillar-card" style={{ borderRadius: 24, border: "1px solid rgba(61, 31, 45, 0.1)", background: "#FBF8F5" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <HeartHandshake size={16} strokeWidth={1.8} aria-hidden="true" />
              ۰۲
            </span>
            <h3>تعهد اخلاقی Cruelty-Free</h3>
            <p>تمام فرمولاسیون‌ها و مواد اولیه تأمین‌شده فاقد آزمایش روی حیوانات هستند و با استانداردهای اخلاقی وگان هم‌راستا شده‌اند.</p>
            <small>استاندارد: ۱۰۰٪ بدون تست حیوانی</small>
          </article>
          <article className="dv-pillar-card" style={{ borderRadius: 24, border: "1px solid rgba(61, 31, 45, 0.1)", background: "#FBF8F5" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <FileCheck2 size={16} strokeWidth={1.8} aria-hidden="true" />
              ۰۳
            </span>
            <h3>شفافیت کامل INCI</h3>
            <p>فهرست دقیق ترکیبات، سطح pH فیزیولوژیک، هشدارهای مصرف و نقش هر ماده فعال در صفحه محصول در دسترس است.</p>
            <small>وضعیت: منتشرشده در صفحات محصول</small>
          </article>
          <article className="dv-pillar-card" style={{ borderRadius: 24, border: "1px solid rgba(61, 31, 45, 0.1)", background: "#FBF8F5" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ThermometerSnowflake size={16} strokeWidth={1.8} aria-hidden="true" />
              ۰۴
            </span>
            <h3>کنترل دمای زنجیره تأمین</h3>
            <p>نگهداری اکتیوهای حساس به نور و گرما در شرایط کنترل‌شده و ارسال با بسته‌بندی عایق از انبار مرکزی.</p>
            <small>پایش: کنترل کیفیت قبل از ارسال</small>
          </article>
          <article className="dv-pillar-card" style={{ borderRadius: 24, border: "1px solid rgba(61, 31, 45, 0.1)", background: "#FBF8F5" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Leaf size={16} strokeWidth={1.8} aria-hidden="true" />
              ۰۵
            </span>
            <h3>بسته‌بندی زیست‌سازگار</h3>
            <p>کاهش پلاستیک‌های یک‌بارمصرف، استفاده از شیشه‌های عایق قابل بازیافت و طراحی ظروف محافظ برای ماندگاری فرمول.</p>
            <small>رویکرد: بسته‌بندی محافظ محیط</small>
          </article>
        </div>
      </section>

      {/* Interactive Formulation Timeline */}
      <section className="dv-about-timeline" aria-labelledby="timelineTitle">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">FORMULATION JOURNEY</span>
            <h2 id="timelineTitle">مسیر چهارمرحله‌ای خلق یک فرمولاسیون</h2>
          </div>
          <p>هر محصول درمالایت از لحظه ایده تا رسیدن به دست شما این چهار ایستگاه کنترلی را پشت سر می‌گذارد.</p>
        </div>
        <div className="dv-timeline-layout">
          <div className="dv-timeline-list" role="group" aria-label="انتخاب مرحله مسیر توسعه">
            {TIMELINE_STEPS.map((step, idx) => (
              <button
                key={step.step}
                className={idx === activeStep ? "is-active" : ""}
                type="button"
                onClick={() => setActiveStep(idx)}
                aria-pressed={idx === activeStep}
              >
                <span>{step.step}</span>
                <strong>{step.title}</strong>
              </button>
            ))}
          </div>
          <article className="dv-timeline-detail" aria-live="polite" style={{ borderRadius: 24, border: "1px solid rgba(61, 31, 45, 0.1)", background: "#FBF8F5" }}>
            <span className="dv-section-kicker" id="timelineEyebrow" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <FlaskConical size={14} strokeWidth={1.8} aria-hidden="true" />
              {currentStep.stage}
            </span>
            <h3 id="timelineHeading">{currentStep.heading}</h3>
            <p id="timelineDescription">{currentStep.description}</p>
            <small id="timelineStatus" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <CheckCircle2 size={14} strokeWidth={1.8} aria-hidden="true" />
              {currentStep.status}
            </small>
          </article>
        </div>
      </section>

      {/* Interactive Laboratory Standards Inspector */}
      <section className="dv-about-evidence" aria-labelledby="labStandardsHeading" style={{ borderRadius: 24 }}>
        <div style={{ flex: "1 1 320px" }}>
          <span className="dv-section-kicker" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={14} strokeWidth={1.8} aria-hidden="true" />
            EVIDENCE BEFORE CLAIMS
          </span>
          <h2 id="labStandardsHeading" style={{ color: "var(--dv-canvas)" }}>پرونده گواهی‌ها و انطباق رگولاتوری</h2>
          <p>انتخاب هر محور، جزئیات کنترل کیفی و شواهد نظارتی مرتبط را نمایش می‌دهد.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            {LAB_STANDARDS.map((std) => (
              <button
                key={std.id}
                type="button"
                onClick={() => setActiveStandard(std.id)}
                className={activeStandard === std.id ? "dv-primary-btn" : "dv-outline-btn"}
                style={{ minHeight: 40, padding: "6px 14px", fontSize: "0.82rem" }}
              >
                {std.title}
              </button>
            ))}
          </div>
        </div>
        <div className="dv-evidence-list" style={{ flex: "1 1 340px" }}>
          <div>
            <b>{currentStandard.badge}</b>
            <span>{currentStandard.summary}</span>
          </div>
          {currentStandard.metrics.map((m, i) => (
            <div key={i}>
              <b>شاخص {i + 1}</b>
              <span>{m}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Continuation CTA */}
      <section className="dv-editorial-cta">
        <div>
          <span className="dv-section-kicker">EXPLORE MORE</span>
          <h2>ادامه مسیر در اکوسیستم درمالایت</h2>
          <p>مقالات تخصصی مجله علمی را بخوانید، فرمولاسیون‌ها را مقایسه کنید یا درخواست همکاری سازمانی ثبت نمایید.</p>
        </div>
        <div className="dv-inline-actions">
          <Link className="dv-primary-btn" href="/products">مرور محصولات</Link>
          <Link className="dv-outline-btn" href="/magazine">مجله علمی</Link>
          <Link className="dv-outline-btn" href="/b2b/apply">نمایندگی و B2B</Link>
          <Link className="dv-outline-btn" href="/contact">تماس با درمالایت</Link>
        </div>
      </section>
    </div>
  );
}
