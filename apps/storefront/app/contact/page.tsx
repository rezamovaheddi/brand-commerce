"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  Clock,
  Info,
  Mail,
  MessageSquarePlus,
  Phone,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import { CartApiError, createLead, createTicket } from "../../lib/support-client";
import { setSavedCustomerPhone } from "../../lib/customer-prefs";
import { useCms } from "../../components/CmsContext";

export default function ContactPage() {
  const { blocks, faqs } = useCms();
  const contactBlock = blocks["contact.info"] as
    | { phone?: string; email?: string; hoursFa?: string }
    | undefined;
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    topic: "",
    message: "",
  });
  const [sendMode, setSendMode] = useState<"lead" | "ticket">("lead");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formStatus, setFormStatus] = useState<{ ok: boolean; msg: string; ticketId?: string; leadId?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Quiz Modal State
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({
    skin: "dry",
    concern: "hydration",
    sensitivity: "no",
    routine: "morning",
  });
  const [quizResult, setQuizResult] = useState<string | null>(null);

  useEffect(() => {
    if (!isQuizOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsQuizOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isQuizOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const errors: Record<string, string> = {};

    if (!formData.name.trim() || formData.name.trim().length < 3) {
      errors.name = "لطفاً نام و نام خانوادگی معتبر وارد کنید (حداقل ۳ نویسه).";
    }

    const cleanMobile = formData.mobile.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!/^09\d{9}$/.test(cleanMobile)) {
      errors.mobile = "شماره همراه معتبر نیست؛ باید با ۰۹ شروع شده و ۱۱ رقم باشد.";
    }

    if (!formData.topic) {
      errors.topic = "لطفاً موضوع پیام را انتخاب کنید.";
    }

    if (!formData.message.trim() || formData.message.trim().length < 15) {
      errors.message = "متن پیام باید حداقل ۱۵ نویسه باشد.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setFormStatus(null);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    setFormStatus(null);

    const topicLabels: Record<string, string> = {
      product: "پرسش درباره محصول",
      ingredients: "ترکیبات و مستندات INCI",
      order: "سفارش و ارسال",
      collaboration: "همکاری و نمایندگی",
      other: "سایر موارد",
    };

    try {
      setSavedCustomerPhone(cleanMobile);
      if (sendMode === "ticket") {
        const category =
          formData.topic === "order"
            ? "SUPPORT"
            : formData.topic === "collaboration"
              ? "SALES"
              : "SUPPORT";
        const created = await createTicket({
          contactName: formData.name.trim(),
          contactPhone: cleanMobile,
          subject: `${topicLabels[formData.topic] || "درخواست"} — ${formData.name.trim()}`,
          body: formData.email.trim() ? `${formData.message.trim()}\n(ایمیل: ${formData.email.trim()})` : formData.message.trim(),
          category,
        });
        setFormStatus({
          ok: true,
          msg: `تیکت پشتیبانی شما با شناسه ${created.id} در سامانه CRM ثبت شد.`,
          ticketId: created.id,
        });
      } else {
        const createdLead = await createLead({
          contactName: formData.name.trim(),
          contactPhone: cleanMobile,
          message: `[${topicLabels[formData.topic] || formData.topic}] ${formData.message.trim()}${
            formData.email.trim() ? ` | ایمیل: ${formData.email.trim()}` : ""
          }`,
          source: "CONTACT_FORM",
        });
        setFormStatus({
          ok: true,
          msg: `پیام شما با کد پیگیری ${createdLead.id.slice(-8)} ثبت شد؛ کارشناسان انسانی درمالایت با شما تماس می‌گیرند.`,
          leadId: createdLead.id,
        });
      }
      setFormData({ name: "", mobile: cleanMobile, email: "", topic: "", message: "" });
    } catch (cause) {
      setFormStatus({
        ok: false,
        msg:
          cause instanceof CartApiError
            ? cause.message
            : "در ارسال پیام خطایی رخ داد. لطفاً اتصال سرور را بررسی کنید.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const skinLabels: Record<string, string> = {
      dry: "خشک و دهیدراته",
      oily: "چرب و مستعد برق افتادن",
      combination: "مختلط",
      sensitive: "حساس و مستعد قرمزی",
      unknown: "نامشخص",
    };
    const concernLabels: Record<string, string> = {
      hydration: "آبرسانی و ترمیم سد دفاعی",
      texture: "بافت و یکنواختی پوست",
      ingredients: "شناخت و تطبیق ترکیبات INCI",
      other: "سایر موارد",
    };

    const summary = `نوع پوست: ${skinLabels[quizAnswers.skin] || "معمولی"} | دغدغه اصلی: ${
      concernLabels[quizAnswers.concern] || "عمومی"
    } | حساسیت: ${quizAnswers.sensitivity === "yes" ? "دارد" : "ندارد/نامطمئن"}`;
    setQuizResult(summary);
    setFormData((prev) => ({
      ...prev,
      topic: prev.topic || "product",
      message: prev.message ? prev.message : `خلاصه وضعیت اولیه: ${summary}\nپرسش من: `,
    }));
  };

  return (
    <div className="dv-container dv-content-page dv-contact-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">تماس و مشاوره</span>
      </nav>

      {/* Intro */}
      <section className="dv-page-intro">
        <span className="dv-section-kicker">WE ARE HERE TO LISTEN</span>
        <h1>گفت‌وگویی روشن، پیش از هر انتخاب</h1>
        <p>
          برای مشاوره پیش از خرید، پیگیری سفارش، بررسی مستندات INCI یا همکاری با داروخانه‌ها پیام خود را ارسال کنید. تمامی درخواست‌ها مستقیماً در سامانه پشتیبانی انسانی و CRM ثبت می‌شوند.
        </p>
      </section>

      {/* Contact Layout */}
      <div className="dv-contact-layout">
        {/* Form Card */}
        <section
          className="dv-contact-form-card"
          aria-labelledby="contactFormTitle"
          style={{
            background: "linear-gradient(180deg, #FBF8F5 0%, #F2EEE9 100%)",
            border: "1px solid rgba(61, 31, 45, 0.1)",
            borderRadius: 24,
          }}
        >
          <div className="dv-contact-card-head">
            <div>
              <span className="dv-section-kicker">CONTACT & TICKET FORM</span>
              <h2 id="contactFormTitle">ارسال پیام به تیم درمالایت</h2>
            </div>
            <span className="dv-contact-mark" aria-hidden="true">
              <Sparkles size={18} strokeWidth={1.6} />
            </span>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            <button
              type="button"
              onClick={() => setSendMode("lead")}
              className={sendMode === "lead" ? "dv-primary-btn" : "dv-outline-btn"}
              style={{ minHeight: 40, padding: "6px 14px", fontSize: "0.82rem", display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <MessageSquarePlus size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>درخواست مشاوره و تماس</span>
            </button>
            <button
              type="button"
              onClick={() => setSendMode("ticket")}
              className={sendMode === "ticket" ? "dv-primary-btn" : "dv-outline-btn"}
              style={{ minHeight: 40, padding: "6px 14px", fontSize: "0.82rem", display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Ticket size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>ثبت تیکت قابل پیگیری (CRM)</span>
            </button>
          </div>

          <form id="contactForm" onSubmit={handleFormSubmit} noValidate>
            <div className="dv-form-grid">
              <div className="dv-field">
                <label htmlFor="contactName">
                  نام و نام خانوادگی <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contactName"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={3}
                  value={formData.name}
                  onChange={handleInputChange}
                  aria-invalid={formErrors.name ? true : undefined}
                  aria-describedby="contactNameError"
                />
                {formErrors.name && (
                  <small className="dv-field-error" id="contactNameError" role="alert">
                    {formErrors.name}
                  </small>
                )}
              </div>

              <div className="dv-field">
                <label htmlFor="contactMobile">
                  شماره همراه <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contactMobile"
                  name="mobile"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder="۰۹۱۲۱۲۳۴۵۶۷"
                  required
                  value={formData.mobile}
                  onChange={handleInputChange}
                  aria-invalid={formErrors.mobile ? true : undefined}
                  aria-describedby="contactMobileHelp contactMobileError"
                />
                <small className="dv-field-help" id="contactMobileHelp">
                  برای پیگیری وضعیت تیکت یا هماهنگی پاسخ با کارشناس استفاده می‌شود.
                </small>
                {formErrors.mobile && (
                  <small className="dv-field-error" id="contactMobileError" role="alert">
                    {formErrors.mobile}
                  </small>
                )}
              </div>

              <div className="dv-field">
                <label htmlFor="contactEmail">
                  ایمیل <span>اختیاری</span>
                </label>
                <input
                  id="contactEmail"
                  name="email"
                  type="email"
                  dir="ltr"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>

              <div className="dv-field">
                <label htmlFor="contactTopic">
                  موضوع پیام <span aria-hidden="true">*</span>
                </label>
                <select id="contactTopic" name="topic" required value={formData.topic} onChange={handleInputChange} aria-invalid={formErrors.topic ? true : undefined} aria-describedby="contactTopicError">
                  <option value="">انتخاب موضوع</option>
                  <option value="product">پرسش درباره محصول</option>
                  <option value="ingredients">ترکیبات و مستندات INCI</option>
                  <option value="order">سفارش و ارسال</option>
                  <option value="collaboration">همکاری و نمایندگی</option>
                  <option value="other">سایر موارد</option>
                </select>
                {formErrors.topic && (
                  <small className="dv-field-error" id="contactTopicError" role="alert">
                    {formErrors.topic}
                  </small>
                )}
              </div>

              <div className="dv-field dv-field-wide">
                <label htmlFor="contactMessage">
                  متن پیام <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contactMessage"
                  name="message"
                  rows={5}
                  required
                  minLength={15}
                  maxLength={1200}
                  placeholder="موضوع و پرسش خود را بنویسید…"
                  value={formData.message}
                  onChange={handleInputChange}
                  aria-invalid={formErrors.message ? true : undefined}
                  aria-describedby="contactMessageError contactMessageCount"
                />
                <div className="dv-field-foot">
                  {formErrors.message ? (
                    <small className="dv-field-error" id="contactMessageError" role="alert">
                      {formErrors.message}
                    </small>
                  ) : <span />}
                  <small id="contactMessageCount">{formData.message.length} / ۱۲۰۰</small>
                </div>
              </div>
            </div>

            <div className="dv-consent-note">
              <Info size={18} strokeWidth={1.75} aria-hidden="true" style={{ flexShrink: 0, color: "var(--dv-plum, #5C2E42)" }} />
              <p>
                اطلاعات شما تنها برای رسیدگی توسط کارشناسان بالینی درمالایت در سامانه CRM ثبت می‌شود. برای ارسال تیکت چندپیامی می‌توانید حالت «ثبت تیکت قابل پیگیری» را انتخاب کنید.
              </p>
            </div>

            <button className="dv-primary-btn" type="submit" disabled={submitting} style={{ minHeight: 46 }}>
              {submitting
                ? "در حال ثبت در سامانه..."
                : sendMode === "ticket"
                  ? "ثبت تیکت پشتیبانی و دریافت کد پیگیری"
                  : "ارسال پیام مشاوره و تماس"}
            </button>

            {formStatus && (
              <div
                className="dv-form-status"
                id="contactFormStatus"
                role="status"
                aria-live="polite"
                style={{
                  marginTop: 16,
                  background: formStatus.ok ? "var(--dv-success-bg, #EBF3EF)" : "var(--dv-danger-bg, #FCEEEE)",
                  borderColor: formStatus.ok ? "rgba(43, 94, 75, 0.35)" : "rgba(158, 59, 59, 0.35)",
                  color: formStatus.ok ? "var(--dv-success, #2B5E4B)" : "var(--dv-danger, #9E3B3B)",
                }}
              >
                <p style={{ margin: 0, fontWeight: 700 }}>{formStatus.msg}</p>
                {formStatus.ticketId && (
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
                    <Link href={`/support?ticket=${encodeURIComponent(formStatus.ticketId)}`} className="dv-primary-btn" style={{ minHeight: 38, padding: "6px 14px", fontSize: "0.8rem" }}>
                      مشاهده و ادامه تیکت در مرکز پشتیبانی
                    </Link>
                    <Link href="/account" className="dv-outline-btn" style={{ minHeight: 38, padding: "6px 14px", fontSize: "0.8rem" }}>
                      ورود به پنل کاربری
                    </Link>
                  </div>
                )}
              </div>
            )}
          </form>
        </section>

        {/* Aside */}
        <aside className="dv-contact-aside">
          <section
            className="dv-contact-aside-card"
            style={{
              background: "#FBF8F5",
              border: "1px solid rgba(61, 31, 45, 0.1)",
              borderRadius: 24,
            }}
          >
            <span className="dv-section-kicker">HUMAN SUPPORT</span>
            <h2>ارتباط مستقیم با کلینیک و پشتیبانی</h2>
            <p>در ساعات کاری، کارشناسان علمی و پشتیبانی سفارشات به صورت مستقیم پاسخگو هستند.</p>
            <div className="dv-contact-channel">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Phone size={14} strokeWidth={1.8} aria-hidden="true" />
                تلفن پشتیبانی
              </span>
              <strong dir="ltr">{contactBlock?.phone ?? "۰۲۱-۸۸۹۹۰۰۲۲"}</strong>
            </div>
            <div className="dv-contact-channel">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Mail size={14} strokeWidth={1.8} aria-hidden="true" />
                ایمیل رسمی
              </span>
              <strong dir="ltr">{contactBlock?.email ?? "care@dermalight.ir"}</strong>
            </div>
            <div className="dv-contact-channel">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Clock size={14} strokeWidth={1.8} aria-hidden="true" />
                ساعات پاسخ‌گویی
              </span>
              <strong>{contactBlock?.hoursFa ?? "شنبه تا چهارشنبه ۹ الی ۱۸"}</strong>
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Link href="/support" className="dv-outline-btn" style={{ width: "100%", justifyContent: "center", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span>مرکز تیکت و رهگیری پاسخ</span>
                <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="dv-contact-quiz-card" id="consultation" style={{ borderRadius: 24 }}>
            <span className="dv-section-kicker" style={{ color: "var(--dv-champagne)", display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ClipboardList size={14} strokeWidth={1.8} aria-hidden="true" />
              SKIN ROUTINE DISCOVERY
            </span>
            <h2 style={{ color: "var(--dv-canvas)" }}>دغدغه پوستی خود را سریع مشخص کنید</h2>
            <p style={{ color: "var(--dv-sand)" }}>نتیجه این ارزیابی کوتاه به‌طور خودکار به متن پیام شما اضافه می‌شود تا مشاور دقیق‌تر راهنمایی کند.</p>
            <button
              type="button"
              className="dv-outline-btn"
              id="openConsultationQuiz"
              onClick={() => setIsQuizOpen(true)}
            >
              شروع پرسش‌های اولیه
            </button>
          </section>
        </aside>
      </div>

      {/* FAQ Section */}
      <section className="dv-faq-section">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">FREQUENT QUESTIONS</span>
            <h2>پرسش‌های متداول مشتریان</h2>
          </div>
          <p>پاسخ پرسش‌های رایج پیش از ثبت سفارش یا دریافت مشاوره بالینی.</p>
        </div>
        <div className="dv-faq-list">
          {faqs.map((faq) => (
            <details key={faq.id} name="contact-faq">
              <summary>{faq.questionFa}</summary>
              <p>{faq.answerFa}</p>
            </details>
          ))}
          <details name="contact-faq">
            <summary>چطور ترکیبات INCI و پرونده علمی یک محصول را بررسی کنم؟</summary>
            <p>در صفحه هر محصول فهرست کامل INCI، سطح pH، روش مصرف و هشدارهای سازگاری درج شده است. همچنین می‌توانید چند محصول را هم‌زمان در میز مقایسه بررسی کنید.</p>
          </details>
          <details name="contact-faq">
            <summary>چگونه وضعیت سفارش یا تیکت ثبت‌شده را پیگیری کنم؟</summary>
            <p>از بخش «پیگیری سفارش» یا «پنل کاربری (/account)» با وارد کردن شماره موبایل یا کد رهگیری، وضعیت لحظه‌ای مرسوله و گفتگوهای تیکت قابل مشاهده است.</p>
          </details>
          <details name="contact-faq">
            <summary>شرایط سفارش سازمانی و پخش داروخانه‌ای (B2B) چیست؟</summary>
            <p>داروخانه‌ها و کلینیک‌ها می‌توانند از طریق صفحه «درخواست نمایندگی (/b2b/apply)» مدارک خود را ارسال و پس از تأیید، از پورتال B2B پیش‌فاکتور رسمی دریافت کنند.</p>
          </details>
          <details name="contact-faq">
            <summary>آیا امکان بازگشت کالا در صورت عدم سازگاری وجود دارد؟</summary>
            <p>درمالایت تا ۷ روز امکان بررسی بازگشت کالاهای پلمپ‌شده و همچنین ثبت تیکت اختصاصی بررسی حساسیت پوستی را در بخش پشتیبانی فراهم کرده است.</p>
          </details>
        </div>
      </section>

      {/* Consultation Quiz Dialog Modal */}
      {isQuizOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="consultQuizTitle"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(61, 31, 45, 0.55)",
            backdropFilter: "blur(8px)",
            padding: 16,
          }}
        >
          <div
            className="dv-dialog dv-consult-dialog"
            style={{
              display: "block",
              width: "100%",
              maxWidth: 580,
              backgroundColor: "var(--dv-paper, #FFFFFF)",
              borderRadius: 24,
              border: "1px solid var(--dv-sand, #E8E2DC)",
              boxShadow: "var(--dv-shadow-lg, 0 24px 60px rgba(31, 26, 28, 0.14))",
              overflow: "hidden",
            }}
          >
            <div className="dv-dialog-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid var(--dv-sand, #E8E2DC)" }}>
              <div>
                <span className="dv-section-kicker">INITIAL DISCOVERY</span>
                <h2 id="consultQuizTitle" style={{ margin: 0, fontSize: "1.2rem", color: "var(--dv-navy, #3D1F2D)" }}>پرسش‌های اولیه مشاوره</h2>
              </div>
              <button
                type="button"
                className="dv-dialog-close"
                onClick={() => setIsQuizOpen(false)}
                aria-label="بستن پرسش‌ها"
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "var(--dv-muted, #705649)", minWidth: 44, minHeight: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
              >
                <X size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>

            <form className="dv-dialog-body" id="consultationQuizForm" onSubmit={handleQuizSubmit} style={{ padding: "24px 28px" }}>
              <fieldset style={{ border: "none", padding: 0, marginBottom: 16 }}>
                <legend style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-navy, #3D1F2D)", marginBottom: 8 }}>۱. نوع پوست خود را چطور توصیف می‌کنید؟</legend>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <label><input type="radio" name="skin" value="dry" aria-label="پوست خشک" checked={quizAnswers.skin === "dry"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} required /> خشک</label>
                  <label><input type="radio" name="skin" value="oily" aria-label="پوست چرب" checked={quizAnswers.skin === "oily"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} /> چرب</label>
                  <label><input type="radio" name="skin" value="combination" aria-label="پوست مختلط" checked={quizAnswers.skin === "combination"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} /> مختلط</label>
                  <label><input type="radio" name="skin" value="sensitive" aria-label="پوست حساس" checked={quizAnswers.skin === "sensitive"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} /> حساس</label>
                  <label><input type="radio" name="skin" value="unknown" aria-label="نوع پوست نامشخص" checked={quizAnswers.skin === "unknown"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} /> نمی‌دانم</label>
                </div>
              </fieldset>

              <fieldset style={{ border: "none", padding: 0, marginBottom: 16 }}>
                <legend style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-navy, #3D1F2D)", marginBottom: 8 }}>۲. مهم‌ترین موضوع گفت‌وگو چیست؟</legend>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <label><input type="radio" name="concern" value="hydration" aria-label="دغدغه رطوبت و خشکی" checked={quizAnswers.concern === "hydration"} onChange={(e) => setQuizAnswers((p) => ({ ...p, concern: e.target.value }))} required /> رطوبت و خشکی</label>
                  <label><input type="radio" name="concern" value="texture" aria-label="دغدغه بافت و ظاهر پوست" checked={quizAnswers.concern === "texture"} onChange={(e) => setQuizAnswers((p) => ({ ...p, concern: e.target.value }))} /> بافت و ظاهر پوست</label>
                  <label><input type="radio" name="concern" value="ingredients" aria-label="دغدغه شناخت ترکیبات" checked={quizAnswers.concern === "ingredients"} onChange={(e) => setQuizAnswers((p) => ({ ...p, concern: e.target.value }))} /> شناخت ترکیبات</label>
                  <label><input type="radio" name="concern" value="other" aria-label="دغدغه موضوع دیگر" checked={quizAnswers.concern === "other"} onChange={(e) => setQuizAnswers((p) => ({ ...p, concern: e.target.value }))} /> موضوع دیگر</label>
                </div>
              </fieldset>

              <fieldset style={{ border: "none", padding: 0, marginBottom: 16 }}>
                <legend style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-navy, #3D1F2D)", marginBottom: 8 }}>۳. آیا حساسیت شناخته‌شده یا ملاحظه خاصی دارید؟</legend>
                <div style={{ display: "flex", gap: 16 }}>
                  <label><input type="radio" name="sensitivity" value="yes" aria-label="دارای حساسیت پوستی" checked={quizAnswers.sensitivity === "yes"} onChange={(e) => setQuizAnswers((p) => ({ ...p, sensitivity: e.target.value }))} required /> بله</label>
                  <label><input type="radio" name="sensitivity" value="no" aria-label="بدون حساسیت پوستی" checked={quizAnswers.sensitivity === "no"} onChange={(e) => setQuizAnswers((p) => ({ ...p, sensitivity: e.target.value }))} /> خیر</label>
                  <label><input type="radio" name="sensitivity" value="unsure" aria-label="نامطمئن از حساسیت پوستی" checked={quizAnswers.sensitivity === "unsure"} onChange={(e) => setQuizAnswers((p) => ({ ...p, sensitivity: e.target.value }))} /> مطمئن نیستم</label>
                </div>
              </fieldset>

              <button className="dv-primary-btn" type="submit" style={{ width: "100%", marginTop: 8 }}>
                درج خلاصه در فرم تماس و نمایش نتیجه
              </button>

              {quizResult && (
                <div id="consultQuizResult" className="dv-form-status" role="status" aria-live="polite" style={{ marginTop: 14 }}>
                  {quizResult}
                  <div style={{ marginTop: 8 }}>
                    <button type="button" className="dv-outline-btn" onClick={() => setIsQuizOpen(false)} style={{ fontSize: "0.8rem", padding: "6px 12px" }}>
                      بستن و تکمیل فرم تماس
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
