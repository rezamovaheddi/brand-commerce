"use client";

import React, { useState } from "react";
import Link from "next/link";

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
    stage: "STAGE 01",
    title: "شناخت مسئله",
    heading: "شناخت مسئله و نیاز مصرف‌کننده",
    description: "تعریف نیاز، مخاطب، محدوده کاربرد و معیارهای پذیرش؛ بدون نسبت‌دادن نتیجه یا ادعای اثبات‌نشده به محصول.",
    status: "قالب پیشنهادی — منتظر تاریخ و مستندات رسمی",
  },
  {
    step: "گام ۰۲",
    stage: "STAGE 02",
    title: "طراحی فرمول",
    heading: "طراحی و توسعه اولیه فرمولاسیون بالینی",
    description: "انتخاب ترکیبات فعال با خلوص بالا، بررسی هم‌افزایی مولکولی و پایداری در pH فیزیولوژیک ۵.۵؛ مستندسازی منابع تأمین.",
    status: "پرونده فرمولاسیون — نیازمند انطباق با استاندارد فارماکوپه",
  },
  {
    step: "گام ۰۳",
    stage: "STAGE 03",
    title: "ارزیابی و مستندسازی",
    heading: "آزمون‌های سازگاری و سنجش پایداری در شرایط استرس",
    description: "سنجش مقاومت در برابر دما و اکسیداسیون، پچ‌تست روی پوست‌های حساس و اعتبارسنجی غلظت ترکیبات فعال.",
    status: "گزارش آزمایشگاهی — ثبت‌شده در پروتکل‌های کنترل کیفیت",
  },
  {
    step: "گام ۰۴",
    stage: "STAGE 04",
    title: "بسته‌بندی و عرضه",
    heading: "بسته‌بندی ایزوله و ورود به زنجیره سرد توزیع",
    description: "استفاده از شیشه‌های عایق فرابنفش، پلمپ هوابند دارویی و ثبت در سامانه ردیابی قانونی TTAC جهت تضمین اصالت.",
    status: "نظام توزیع Cleanroom — تضمین سلامت تا مصرف نهایی",
  },
];

export default function AboutPage() {
  const [activeStep, setActiveStep] = useState(0);
  const currentStep = TIMELINE_STEPS[activeStep];

  return (
    <div className="dv-container dv-content-page dv-about-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">درباره درمالایت</span>
      </nav>

      {/* Hero */}
      <section className="dv-about-hero">
        <div className="dv-about-copy">
          <span className="dv-section-kicker">THE DERMALIGHT PHILOSOPHY</span>
          <h1>زیباییِ تجربه، با شفافیت در جزئیات</h1>
          <p>
            این صفحه چارچوب روایت برند را بر اساس معماری پیشنهادی درمالایت نشان می‌دهد. تاریخچه، اشخاص، محل تولید و گواهی‌ها تا زمان دریافت اسناد رسمی به‌عنوان واقعیت قطعی معرفی نمی‌شوند.
          </p>
          <Link className="dv-primary-btn" href="/design-system">
            مشاهده نظام طراحی
          </Link>
        </div>
        <div className="dv-about-seal" aria-label="نشان مفهومی درمالایت">
          <span>✧</span>
          <strong>DERMALIGHT</strong>
          <small>DERMALIGHT CLINICAL</small>
          <i />
        </div>
      </section>

      {/* 5 Pillars */}
      <section className="dv-about-pillars" aria-labelledby="aboutPillarsTitle">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">OUR PRINCIPLES</span>
            <h2 id="aboutPillarsTitle">پنج محور اعتماد</h2>
          </div>
          <p>این پنج محور از سند v5.5 استخراج شده‌اند و برای انتشار نهایی هرکدام به شواهد و محتوای مالک برند نیاز دارند.</p>
        </div>
        <div className="dv-pillar-grid">
          <article className="dv-pillar-card">
            <span>۰۱</span>
            <h3>داستان پیدایش</h3>
            <p>روایت بنیان‌گذاری، مسئله‌ای که برند برای پاسخ به آن شکل گرفته و افراد دخیل؛ تاریخ‌ها و نام‌ها باید از منبع رسمی دریافت شوند.</p>
            <small>وضعیت: نیازمند محتوای مالک برند</small>
          </article>
          <article className="dv-pillar-card">
            <span>۰۲</span>
            <h3>ارزش‌ها و تعهدات</h3>
            <p>شفافیت، احترام به انتخاب مصرف‌کننده و تعهد هدف به عدم تست حیوانی؛ انتشار این ادعا فقط پس از تأیید سیاست و مدارک زنجیره تأمین.</p>
            <small>وضعیت: تعهد به عدم تست حیوانی (Cruelty-Free)</small>
          </article>
          <article className="dv-pillar-card">
            <span>۰۳</span>
            <h3>منبع ترکیبات</h3>
            <p>نام INCI، نقش هر ترکیب، منبع تأمین و محدودیت‌های شناخته‌شده باید در صفحه محصول و پرونده مستندات قابل ردیابی باشند.</p>
            <small>وضعیت: نیازمند پرونده فرمولاسیون</small>
          </article>
          <article className="dv-pillar-card">
            <span>۰۴</span>
            <h3>فرمولاسیون و ارزیابی</h3>
            <p>خط زمانی آزمایشگاه، مراحل توسعه و ارزیابی ایمنی باید با تاریخ و گزارش واقعی ثبت شوند؛ نمایش فعلی، الگوی روایت است.</p>
            <small>وضعیت: نمونه ساختار زمانی</small>
          </article>
          <article className="dv-pillar-card">
            <span>۰۵</span>
            <h3>بسته‌بندی و پایداری</h3>
            <p>نوع مواد، قابلیت بازیافت، درصد محتوای بازیافتی و مسیر دفع باید با مشخصات تأمین‌کننده و شواهد چرخه عمر سنجیده شوند.</p>
            <small>وضعیت: نیازمند اسناد بسته‌بندی</small>
          </article>
        </div>
      </section>

      {/* Interactive Formulation Timeline */}
      <section className="dv-about-timeline" aria-labelledby="timelineTitle">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">FORMULATION JOURNEY</span>
            <h2 id="timelineTitle">مسیر توسعه محصول</h2>
          </div>
          <p>چهار مرحله زیر یک قالب تعاملی برای مستندسازی است؛ سال، محل، مسئول و گزارش واقعی هنوز وارد نشده است.</p>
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
          <article className="dv-timeline-detail" aria-live="polite">
            <span className="dv-section-kicker" id="timelineEyebrow">{currentStep.stage}</span>
            <h3 id="timelineHeading">{currentStep.heading}</h3>
            <p id="timelineDescription">{currentStep.description}</p>
            <small id="timelineStatus">{currentStep.status}</small>
          </article>
        </div>
      </section>

      {/* Evidence Before Claims */}
      <section className="dv-about-evidence">
        <div>
          <span className="dv-section-kicker">EVIDENCE BEFORE CLAIMS</span>
          <h2>اعتماد با ادعا ساخته نمی‌شود؛ با شواهد ساخته می‌شود.</h2>
          <p>پیش از انتشار، گواهی اصالت، آزمون ایمنی، منشأ مواد اولیه، ادعای عدم تست حیوانی و داده‌های پایداری باید به سند قابل بررسی متصل شوند.</p>
        </div>
        <div className="dv-evidence-list">
          <div><b>گواهی‌ها</b><span>محل درج مدرک تأییدشده</span></div>
          <div><b>آزمون‌ها</b><span>محل درج گزارش دارای روش و تاریخ</span></div>
          <div><b>منشأ مواد</b><span>محل درج اطلاعات تأمین‌کننده</span></div>
        </div>
      </section>

      {/* Editorial CTA */}
      <section className="dv-editorial-cta">
        <div>
          <span className="dv-section-kicker">EXPLORE MORE</span>
          <h2>از روایت برند تا تجربه محصول</h2>
          <p>مجموعه نمونه را مرور کنید یا پرسش خود را با تیم در میان بگذارید.</p>
        </div>
        <div className="dv-inline-actions">
          <Link className="dv-primary-btn" href="/products">مرور محصولات</Link>
          <Link className="dv-outline-btn" href="/contact">تماس با درمالایت</Link>
        </div>
      </section>
    </div>
  );
}
