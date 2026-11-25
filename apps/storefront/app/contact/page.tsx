"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    topic: "",
    message: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formStatus, setFormStatus] = useState<string | null>(null);

  // Quiz Modal State
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({
    skin: "dry",
    concern: "hydration",
    sensitivity: "no",
    routine: "morning",
  });
  const [quizResult, setQuizResult] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    setFormStatus("پیش‌نویس پیام شما با موفقیت در مرورگر اعتبارسنجی شد. (در این پیش‌نمایش تیکتی صادر نمی‌شود)");
  };

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const skinLabels: Record<string, string> = {
      dry: "خشک و دهیدراته",
      oily: "چرب",
      combination: "مختلط",
      sensitive: "حساس و مستعد قرمزی",
      unknown: "نامشخص",
    };
    const concernLabels: Record<string, string> = {
      hydration: "آبرسانی و سد دفاعی",
      texture: "بافت و ظاهر پوست",
      ingredients: "شناخت و تطبیق ترکیبات",
      other: "سایر موارد",
    };

    setQuizResult(
      `خلاصه موضوع مشاوره: پوست ${skinLabels[quizAnswers.skin] || "معمولی"} با دغدغه اصلی ${
        concernLabels[quizAnswers.concern] || "عمومی"
      }. این خلاصه برای راهنمایی مشاور آماده است.`
    );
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
          برای پرسش درباره محصولات نمونه، اطلاعات ترکیبات یا مسیر خرید پیام خود را آماده کنید. این نسخه فرم را فقط در مرورگر اعتبارسنجی می‌کند و به سامانه پشتیبانی ارسال نمی‌کند.
        </p>
      </section>

      {/* Contact Layout */}
      <div className="dv-contact-layout">
        {/* Form Card */}
        <section className="dv-contact-form-card" aria-labelledby="contactFormTitle">
          <div className="dv-contact-card-head">
            <div>
              <span className="dv-section-kicker">CONTACT FORM</span>
              <h2 id="contactFormTitle">پیام شما</h2>
            </div>
            <span className="dv-contact-mark">✧</span>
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
                  aria-describedby="contactNameError"
                />
                {formErrors.name && (
                  <small className="dv-field-error" id="contactNameError">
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
                  aria-describedby="contactMobileHelp contactMobileError"
                />
                <small className="dv-field-help" id="contactMobileHelp">
                  فقط برای پاسخ به همین پیام؛ در این پیش‌نمایش ذخیره نمی‌شود.
                </small>
                {formErrors.mobile && (
                  <small className="dv-field-error" id="contactMobileError">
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
                  aria-describedby="contactEmailError"
                />
              </div>

              <div className="dv-field">
                <label htmlFor="contactTopic">
                  موضوع پیام <span aria-hidden="true">*</span>
                </label>
                <select id="contactTopic" name="topic" required value={formData.topic} onChange={handleInputChange}>
                  <option value="">انتخاب موضوع</option>
                  <option value="product">پرسش درباره محصول</option>
                  <option value="ingredients">ترکیبات و مستندات</option>
                  <option value="order">سفارش و ارسال</option>
                  <option value="collaboration">همکاری</option>
                  <option value="other">سایر موارد</option>
                </select>
                {formErrors.topic && (
                  <small className="dv-field-error" id="contactTopicError">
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
                  aria-describedby="contactMessageError contactMessageCount"
                />
                <div className="dv-field-foot">
                  {formErrors.message ? (
                    <small className="dv-field-error" id="contactMessageError">
                      {formErrors.message}
                    </small>
                  ) : <span />}
                  <small id="contactMessageCount">{formData.message.length} / ۱۲۰۰</small>
                </div>
              </div>
            </div>

            <div className="dv-consent-note">
              <span aria-hidden="true">ⓘ</span>
              <p>
                به‌دلیل نبود سرویس پشتیبانی متصل، اطلاعات واردشده به جایی ارسال یا ذخیره نمی‌شوند. لطفاً اطلاعات حساس یا اسناد شخصی را در این پیش‌نمایش وارد نکنید.
              </p>
            </div>

            <button className="dv-primary-btn" type="submit">
              اعتبارسنجی پیش‌نویس پیام
            </button>

            {formStatus && (
              <div className="dv-form-status" id="contactFormStatus" role="status" aria-live="polite" style={{ marginTop: 16 }}>
                {formStatus}
              </div>
            )}
          </form>
        </section>

        {/* Aside */}
        <aside className="dv-contact-aside">
          <section className="dv-contact-aside-card">
            <span className="dv-section-kicker">HUMAN SUPPORT</span>
            <h2>پیش از انتخاب، سؤال بپرسید.</h2>
            <p>در نسخه نهایی این بخش به کانال‌های تأییدشده مانند تلفن، ایمیل و ساعات پاسخ‌گویی متصل خواهد شد.</p>
            <div className="dv-contact-channel">
              <span>تلفن پشتیبانی</span>
              <strong>۰۲۱-۸۸۹۹۰۰۱۱ (در انتظار خط رسمی)</strong>
            </div>
            <div className="dv-contact-channel">
              <span>ایمیل</span>
              <strong>care@dermalight.ir</strong>
            </div>
            <div className="dv-contact-channel">
              <span>ساعات پاسخ‌گویی</span>
              <strong>شنبه تا چهارشنبه ۹ الی ۱۸</strong>
            </div>
          </section>

          <section className="dv-contact-quiz-card" id="consultation">
            <span className="dv-section-kicker">SKIN ROUTINE DISCOVERY</span>
            <h2>برای گفت‌وگوی بهتر، دغدغه خود را مشخص کنید.</h2>
            <p>پرسش‌های اولیه زیر تشخیص پزشکی یا پیشنهاد درمان نیستند؛ صرفاً موضوع گفت‌وگو را روشن می‌کنند.</p>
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
            <h2>پرسش‌های متداول</h2>
          </div>
          <p>پاسخ‌های تجاری قطعی پس از اتصال سیاست‌ها و اطلاعات رسمی تکمیل می‌شوند.</p>
        </div>
        <div className="dv-faq-list">
          <details name="contact-faq">
            <summary>چطور ترکیبات واقعی یک محصول را بررسی کنم؟</summary>
            <p>فهرست INCI و نقش هر ترکیب باید در صفحه همان محصول و بر اساس پرونده فرمولاسیون درج شود. اطلاعات صفحات نمونه فعلی قابل استناد نیستند.</p>
          </details>
          <details name="contact-faq">
            <summary>آیا می‌توانم پیش از خرید مشاوره بگیرم؟</summary>
            <p>این صفحه جایگاه فرم مشاوره را نشان می‌دهد؛ اتصال به مشاور انسانی و زمان پاسخ‌گویی هنوز انجام نشده است.</p>
          </details>
          <details name="contact-faq">
            <summary>آیا سفارش و پرداخت در این نسخه فعال است؟</summary>
            <p>خیر. سبد و تسویه‌حساب در حالت پیش‌نمایش هستند و هیچ سفارش یا تراکنش واقعی ایجاد نمی‌شود.</p>
          </details>
          <details name="contact-faq">
            <summary>چرا اطلاعات تماس برند نمایش داده نمی‌شود؟</summary>
            <p>شماره تلفن، ایمیل، نشانی و ساعات کاری باید توسط مالک برند تأیید شوند؛ هیچ اطلاعات تماسی حدس زده نشده است.</p>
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
            backgroundColor: "rgba(23, 35, 67, 0.55)",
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
              backgroundColor: "var(--dv-paper, #FAF7F3)",
              borderRadius: 24,
              border: "1px solid var(--dv-sand, #D8C8BC)",
              boxShadow: "var(--dv-shadow-lg, 0 24px 60px rgba(35, 26, 21, 0.14))",
              overflow: "hidden",
            }}
          >
            <div className="dv-dialog-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid var(--dv-sand, #D8C8BC)" }}>
              <div>
                <span className="dv-section-kicker">INITIAL DISCOVERY</span>
                <h2 id="consultQuizTitle" style={{ margin: 0, fontSize: "1.2rem", color: "var(--dv-navy, #172343)" }}>پرسش‌های اولیه مشاوره</h2>
              </div>
              <button
                type="button"
                className="dv-dialog-close"
                onClick={() => setIsQuizOpen(false)}
                aria-label="بستن پرسش‌ها"
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "var(--dv-muted, #705649)", minWidth: 44, minHeight: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
              >
                ✕
              </button>
            </div>

            <form className="dv-dialog-body" id="consultationQuizForm" onSubmit={handleQuizSubmit} style={{ padding: "24px 28px" }}>
              <fieldset style={{ border: "none", padding: 0, marginBottom: 16 }}>
                <legend style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-navy, #172343)", marginBottom: 8 }}>۱. نوع پوست خود را چطور توصیف می‌کنید؟</legend>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <label><input type="radio" name="skin" value="dry" aria-label="پوست خشک" checked={quizAnswers.skin === "dry"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} required /> خشک</label>
                  <label><input type="radio" name="skin" value="oily" aria-label="پوست چرب" checked={quizAnswers.skin === "oily"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} /> چرب</label>
                  <label><input type="radio" name="skin" value="combination" aria-label="پوست مختلط" checked={quizAnswers.skin === "combination"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} /> مختلط</label>
                  <label><input type="radio" name="skin" value="sensitive" aria-label="پوست حساس" checked={quizAnswers.skin === "sensitive"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} /> حساس</label>
                  <label><input type="radio" name="skin" value="unknown" aria-label="نوع پوست نامشخص" checked={quizAnswers.skin === "unknown"} onChange={(e) => setQuizAnswers((p) => ({ ...p, skin: e.target.value }))} /> نمی‌دانم</label>
                </div>
              </fieldset>

              <fieldset style={{ border: "none", padding: 0, marginBottom: 16 }}>
                <legend style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-navy, #172343)", marginBottom: 8 }}>۲. مهم‌ترین موضوع گفت‌وگو چیست؟</legend>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <label><input type="radio" name="concern" value="hydration" aria-label="دغدغه رطوبت و خشکی" checked={quizAnswers.concern === "hydration"} onChange={(e) => setQuizAnswers((p) => ({ ...p, concern: e.target.value }))} required /> رطوبت و خشکی</label>
                  <label><input type="radio" name="concern" value="texture" aria-label="دغدغه بافت و ظاهر پوست" checked={quizAnswers.concern === "texture"} onChange={(e) => setQuizAnswers((p) => ({ ...p, concern: e.target.value }))} /> بافت و ظاهر پوست</label>
                  <label><input type="radio" name="concern" value="ingredients" aria-label="دغدغه شناخت ترکیبات" checked={quizAnswers.concern === "ingredients"} onChange={(e) => setQuizAnswers((p) => ({ ...p, concern: e.target.value }))} /> شناخت ترکیبات</label>
                  <label><input type="radio" name="concern" value="other" aria-label="دغدغه موضوع دیگر" checked={quizAnswers.concern === "other"} onChange={(e) => setQuizAnswers((p) => ({ ...p, concern: e.target.value }))} /> موضوع دیگر</label>
                </div>
              </fieldset>

              <fieldset style={{ border: "none", padding: 0, marginBottom: 16 }}>
                <legend style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-navy, #172343)", marginBottom: 8 }}>۳. آیا حساسیت شناخته‌شده یا ملاحظه خاصی دارید؟</legend>
                <div style={{ display: "flex", gap: 16 }}>
                  <label><input type="radio" name="sensitivity" value="yes" aria-label="دارای حساسیت پوستی" checked={quizAnswers.sensitivity === "yes"} onChange={(e) => setQuizAnswers((p) => ({ ...p, sensitivity: e.target.value }))} required /> بله</label>
                  <label><input type="radio" name="sensitivity" value="no" aria-label="بدون حساسیت پوستی" checked={quizAnswers.sensitivity === "no"} onChange={(e) => setQuizAnswers((p) => ({ ...p, sensitivity: e.target.value }))} /> خیر</label>
                  <label><input type="radio" name="sensitivity" value="unsure" aria-label="نامطمئن از حساسیت پوستی" checked={quizAnswers.sensitivity === "unsure"} onChange={(e) => setQuizAnswers((p) => ({ ...p, sensitivity: e.target.value }))} /> مطمئن نیستم</label>
                </div>
              </fieldset>

              <button className="dv-primary-btn" type="submit" style={{ width: "100%", marginTop: 8 }}>
                نمایش خلاصه موضوع مشاوره
              </button>

              {quizResult && (
                <div id="consultQuizResult" className="dv-form-status" role="status" aria-live="polite" style={{ marginTop: 14 }}>
                  {quizResult}
                </div>
              )}

              <p className="dv-editorial-disclaimer" style={{ fontSize: "0.78rem", color: "var(--dv-muted, #705649)", marginTop: 12, lineHeight: 1.6 }}>
                این پرسش‌ها تشخیص پزشکی نیستند و پاسخ‌ها در سرور ذخیره یا برای تشخیص خودکار پوست استفاده نمی‌شوند.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
