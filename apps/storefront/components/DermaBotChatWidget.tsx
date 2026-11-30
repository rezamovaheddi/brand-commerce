"use client";

import React, { useState, useEffect, useRef } from "react";
import { useCart } from "./cart/CartProvider";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  recommendation?: {
    title: string;
    sku: string;
    slug: string;
    price: string;
  };
}

const BOT_KNOWLEDGE: Record<string, { answer: string; recommendation?: { title: string; sku: string; slug: string; price: string } }> = {
  skin_type: {
    answer: "برای پوست‌های کم‌آب یا آسیب‌دیده با سد دفاعی ضعیف، روتین ترکیبی حاوی سرامیدهای خالص و هیالورونیک اسید چندوزنی توصیه می‌شود تا بازسازی اپیدرم بدون ایجاد حس سنگینی تسریع شود.",
    recommendation: {
      title: "سرم آبرسان هیالورونیک اسید B5 لاروش پوزای",
      sku: "DMV-SRM-30H",
      slug: "ethereal-hyaluronic-serum",
      price: "۳,۲۵۰,۰۰۰ ریال",
    },
  },
  pigment: {
    answer: "در درمان لک و تیرگی، ترکیب نیاسینامید ۱۰٪ به همراه لایه‌برداری ملایم AHA/BHA باعث تسریع نوسازی سلولی و یکنواخت شدن تن پوست بدون تحریک فیزیولوژیک می‌گردد.",
    recommendation: {
      title: "سرم لایه‌بردار و شفاف‌کننده AHA 30% + BHA 2% اوردینری",
      sku: "DMV-MST-50",
      slug: "ethereal-barrier-cream",
      price: "۲,۴۵۰,۰۰۰ ریال",
    },
  },
  sunscreen: {
    answer: "برای محافظت روزانه در برابر اشعه‌های UVA/UVB و آلودگی شهری، فلوئید ضدآفتاب بر پایه آب فاقد چربی با فیلترهای استاندارد PA++++ و بدون اثر سفیدی ایده‌آل‌ترین انتخاب است.",
    recommendation: {
      title: "کرم ضد آفتاب فلوئید فاقد چربی مدال اس ویشی SPF50",
      sku: "DMV-SUN-50F",
      slug: "ethereal-fluid-sunscreen-spf50",
      price: "۲,۸۹۰,۰۰۰ ریال",
    },
  },
  b2b: {
    answer: "همکاران داروخانه‌ای، کلینیک‌های پوست و مراکز درمانی می‌توانند از طریق پورتال اختصاصی B2B RFQ استعلام قیمت عمده، سفارش کارتن‌های سازمانی و دریافت پیش‌فاکتور رسمی را با گواهی CoA ثبت فرمایند.",
  },
};

export default function DermaBotChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m-welcome",
      sender: "bot",
      text: "سلام! من دستیار هوشمند درموکازمتیک درمالایت هستم. چطور می‌توانم در انتخاب فرمولاسیون، سازگاری با سد دفاعی پوست یا استعلام محصولات به شما کمک کنم؟",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { add, openDrawer } = useCart();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    const handleOpenAdvisor = () => setIsOpen((prev) => !prev);
    window.addEventListener("dermalight:open-advisor", handleOpenAdvisor);
    return () => window.removeEventListener("dermalight:open-advisor", handleOpenAdvisor);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSend = (text: string) => {
    const query = text.trim();
    if (!query) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // AI answer synthesis
    setTimeout(() => {
      let matchedKey = "skin_type";
      if (query.includes("لک") || query.includes("تیرگی") || query.includes("روشن")) {
        matchedKey = "pigment";
      } else if (query.includes("آفتاب") || query.includes("spf") || query.includes("چرب")) {
        matchedKey = "sunscreen";
      } else if (query.includes("عمده") || query.includes("همکار") || query.includes("داروخانه") || query.includes("b2b")) {
        matchedKey = "b2b";
      }

      const info = BOT_KNOWLEDGE[matchedKey];
      const botMsg: Message = {
        id: `b-${Date.now()}`,
        sender: "bot",
        text: info.answer,
        recommendation: info.recommendation,
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleAddRecommended = async (sku: string) => {
    try {
      await add(sku, 1);
      openDrawer();
    } catch {
      // fallback
    }
  };

  return (
    <>
      {/* Floating Action Trigger Button */}
      <div
        className="dv-floating-chat-trigger"
        style={{
          position: "fixed",
          bottom: 24,
          left: 24,
          zIndex: 90,
          display: "none",
          alignItems: "center",
          gap: 10,
        }}
        dir="ltr"
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="گفتگو با مشاور هوشمند پوست درمالایت"
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--dv-action, #5C2E42) 0%, var(--dv-navy, #3D1F2D) 100%)",
            color: "var(--dv-paper)",
            border: "2px solid rgba(255, 255, 255, 0.8)",
            boxShadow: "0 10px 30px rgba(92, 46, 66, 0.35), 0 0 0 1px rgba(31, 26, 28, 0.05)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
            transform: isOpen ? "rotate(90deg) scale(0.95)" : "scale(1)",
          }}
        >
          {isOpen ? (
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
              <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
            </svg>
          )}
        </button>

        {!isOpen && (
          <div
            className="dv-floating-chat-label"
            onClick={() => setIsOpen(true)}
            style={{
              cursor: "pointer",
              background: "var(--dv-paper, #FFFFFF)",
              padding: "8px 14px",
              borderRadius: 20,
              boxShadow: "0 6px 20px rgba(31, 26, 28, 0.1)",
              border: "1px solid var(--dv-sand, #E8E2DC)",
              fontSize: "0.82rem",
              fontWeight: 700,
              letterSpacing: 0,
              color: "var(--dv-navy, #3D1F2D)",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
            dir="rtl"
          >
            <span
              style={{
                color: "var(--dv-action, #5C2E42)",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
            </span>
            <span>مشاور هوشمند پوست</span>
          </div>
        )}
      </div>

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div
          className="dv-floating-chat-window"
          role="dialog"
          aria-label="پنجره مشاوره هوشمند درمالایت"
          style={{
            position: "fixed",
            bottom: 92,
            left: 24,
            width: "calc(100vw - 48px)",
            maxWidth: 380,
            height: "min(520px, calc(100vh - 120px))",
            backgroundColor: "var(--dv-paper, #FFFFFF)",
            borderRadius: 24,
            border: "1px solid var(--dv-sand, #E8E2DC)",
            boxShadow: "0 25px 50px -12px rgba(61, 31, 45, 0.25), 0 0 0 1px rgba(31, 26, 28, 0.06)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            zIndex: 9990,
            animation: "slideUpFade 0.25s ease-out",
          }}
          dir="rtl"
        >
          {/* Header */}
          <div
            style={{
              padding: "16px 20px",
              background: "linear-gradient(135deg, var(--dv-action, #5C2E42) 0%, var(--dv-navy, #3D1F2D) 100%)",
              color: "var(--dv-paper)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "rgba(255, 255, 255, 0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 18h8" />
                  <path d="M3 22h18" />
                  <path d="M14 22a7 7 0 1 0 0-14h-1" />
                  <path d="M9 14h2" />
                  <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
                  <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
                </svg>
              </div>
              <div>
                <span style={{ fontWeight: 800, fontSize: "0.95rem", display: "block", letterSpacing: 0 }}>
                  مشاور درموکازمتیک درمالایت
                </span>
                <span style={{ fontSize: "0.72rem", opacity: 0.85, letterSpacing: 0 }}>
                  پاسخگویی بر پایه فارماکوپه و شواهد بالینی
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="بستن"
              style={{
                background: "transparent",
                border: "none",
                color: "var(--dv-paper)",
                cursor: "pointer",
                padding: 4,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {/* Messages Flow */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              background: "var(--dv-canvas, #F9F7F4)",
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.sender === "user" ? "flex-start" : "flex-end",
                  maxWidth: "88%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: 16,
                    backgroundColor: m.sender === "user" ? "var(--dv-action, #5C2E42)" : "var(--dv-paper)",
                    color: m.sender === "user" ? "var(--dv-paper)" : "var(--dv-ink, #1F1A1C)",
                    fontSize: "0.86rem",
                    lineHeight: 1.6,
                    letterSpacing: 0,
                    border: m.sender === "user" ? "none" : "1px solid var(--dv-sand, #E8E2DC)",
                    boxShadow: m.sender === "user" ? "0 4px 12px rgba(92, 46, 66, 0.25)" : "0 2px 6px rgba(31, 26, 28, 0.03)",
                  }}
                >
                  {m.text}
                </div>

                {/* Optional Product Recommendation Card */}
                {m.recommendation && (
                  <div
                    style={{
                      backgroundColor: "var(--dv-paper)",
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                      borderRadius: 14,
                      padding: 10,
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                      boxShadow: "0 4px 12px rgba(31, 26, 28, 0.05)",
                    }}
                  >
                    <span style={{ fontSize: "0.72rem", color: "var(--dv-action, #5C2E42)", fontWeight: 700, letterSpacing: 0 }}>
                      پیشنهاد فرمولاسیون اختصاصی:
                    </span>
                    <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-ink, #1F1A1C)", letterSpacing: 0 }}>
                      {m.recommendation.title}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
                      <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--dv-action, #5C2E42)", letterSpacing: 0 }}>
                        {m.recommendation.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddRecommended(m.recommendation!.sku)}
                        style={{
                          background: "var(--dv-action, #5C2E42)",
                          color: "var(--dv-paper)",
                          border: "none",
                          borderRadius: 10,
                          padding: "6px 12px",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          letterSpacing: 0,
                          cursor: "pointer",
                        }}
                      >
                        خرید مستقیم
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div
                style={{
                  alignSelf: "flex-end",
                  background: "var(--dv-paper)",
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  padding: "8px 14px",
                  borderRadius: 14,
                  fontSize: "0.8rem",
                  letterSpacing: 0,
                  color: "var(--dv-muted, #705649)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span>در حال تحلیل بالینی فرمولاسیون...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div
            style={{
              padding: "8px 12px",
              background: "var(--dv-paper, #FFFFFF)",
              borderTop: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
              display: "flex",
              gap: 6,
              overflowX: "auto",
              whiteSpace: "nowrap",
            }}
          >
            {[
              { query: "تشخیص سد دفاعی و نوع پوست", label: "سد دفاعی و خشکی", icon: "drop" },
              { query: "بهترین روتین ضد لک و نیاسینامید", label: "رفع لک و تیرگی", icon: "spark" },
              { query: "ضدآفتاب سبک فاقد چربی", label: "ضدآفتاب بدون چربی", icon: "sun" },
              { query: "استعلام خرید عمده داروخانه‌ها و B2B", label: "سفارش عمده B2B", icon: "box" },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleSend(chip.query)}
                style={{
                  background: "var(--dv-surface, #F2EEE9)",
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  borderRadius: 9999,
                  padding: "5px 11px",
                  fontSize: "0.72rem",
                  letterSpacing: 0,
                  color: "var(--dv-navy, #3D1F2D)",
                  cursor: "pointer",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                {chip.icon === "drop" ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #5C2E42)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                  </svg>
                ) : chip.icon === "spark" ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #5C2E42)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
                  </svg>
                ) : chip.icon === "sun" ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--dv-gold, #8A6B3F)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2" />
                    <path d="M12 20v2" />
                    <path d="m4.93 4.93 1.41 1.41" />
                    <path d="m17.66 17.66 1.41 1.41" />
                    <path d="M2 12h2" />
                    <path d="M20 12h2" />
                  </svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--dv-navy, #3D1F2D)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                    <path d="m3.3 7 8.7 5 8.7-5" />
                    <path d="M12 22V12" />
                  </svg>
                )}
                <span>{chip.label}</span>
              </button>
            ))}
          </div>

          {/* Input field */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            style={{
              padding: "10px 14px",
              background: "var(--dv-paper, #FFFFFF)",
              borderTop: "1px solid var(--dv-sand, #E8E2DC)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="پرسش خود را درباره پوست یا فرمولاسیون مطرح کنید..."
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontSize: "0.85rem",
                letterSpacing: 0,
                background: "transparent",
                fontFamily: "var(--font-vazir), Vazirmatn, sans-serif",
                color: "var(--dv-ink, #1F1A1C)",
              }}
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="ارسال پیام"
              style={{
                background: input.trim() ? "var(--dv-action, #5C2E42)" : "var(--dv-sand, #E8E2DC)",
                color: "var(--dv-paper)",
                border: "none",
                borderRadius: 10,
                width: 40,
                height: 40,
                cursor: input.trim() ? "pointer" : "not-allowed",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.2s ease",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
