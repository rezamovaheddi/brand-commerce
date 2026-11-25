"use client";

import React, { useEffect, useState } from "react";

interface Prize {
  id: number;
  label: string;
  code: string;
  color: string;
}

const PRIZES: Prize[] = [
  { id: 1, label: "۱۰٪ تخفیف خرید", code: "DERMALIGHT10", color: "#7A4B60" },
  { id: 2, label: "ارسال رایگان", code: "FREESHIP", color: "#172343" },
  { id: 3, label: "سمپل هدیه سرم B5", code: "GIFT-B5", color: "#C29340" },
  { id: 4, label: "۵۰ امتیاز VIP", code: "VIP50", color: "#276749" },
  { id: 5, label: "اعتبار نقدی", code: "CREDIT100K", color: "#26365D" },
  { id: 6, label: "مشاوره اختصاصی", code: "FREE-CONSULT", color: "#9E5D79" },
];

interface DermaLuckyWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DermaLuckyWheelModal({
  isOpen,
  onClose,
}: DermaLuckyWheelModalProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState<Prize | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setWonPrize(null);

    // Pick random prize
    const randomIndex = Math.floor(Math.random() * PRIZES.length);
    const chosenPrize = PRIZES[randomIndex]!;

    // 360 deg * 5 rotations + offset for the selected slice
    const sliceAngle = 360 / PRIZES.length;
    const targetAngle = 1800 + randomIndex * sliceAngle + sliceAngle / 2;

    setRotation((prev) => prev + targetAngle);

    setTimeout(() => {
      setIsSpinning(false);
      setWonPrize(chosenPrize);
    }, 3200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="گردونه شانس درما کلاب"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9996,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        backgroundColor: "rgba(23, 35, 67, 0.62)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          backgroundColor: "var(--dv-paper, #FAF7F3)",
          borderRadius: 28,
          border: "1px solid var(--dv-sand, #D8C8BC)",
          boxShadow: "0 25px 50px -12px rgba(23, 35, 67, 0.3)",
          padding: "32px 24px",
          textAlign: "center",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          style={{
            position: "absolute",
            top: 16,
            left: 16,
            background: "var(--dv-surface, #EFE5DE)",
            border: "1px solid var(--dv-sand, #D8C8BC)",
            borderRadius: "50%",
            width: 36,
            height: 36,
            fontSize: "0.9rem",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--dv-muted, #705649)",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 800,
            letterSpacing: 0,
            padding: "4px 12px",
            borderRadius: 9999,
            backgroundColor: "var(--dv-rose-mist, #F2DDE6)",
            color: "var(--dv-action, #7A4B60)",
            marginBottom: 8,
          }}
        >
          باشگاه مشتریان وفادار درمالایت
        </span>

        <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--dv-navy, #172343)", marginBottom: 6, letterSpacing: 0 }}>
          گردونه جوایز و شانس درما کلاب
        </h3>
        <p style={{ fontSize: "0.82rem", color: "var(--dv-muted, #705649)", marginBottom: 20, letterSpacing: 0 }}>
          هر روز یک بار گردونه را بچرخانید و جوایز اختصاصی یا کدهای تخفیف خرید دریافت کنید!
        </p>

        {/* Wheel Container */}
        <div style={{ position: "relative", width: 260, height: 260, margin: "10px auto 24px" }}>
          {/* Top Indicator Arrow */}
          <div
            style={{
              position: "absolute",
              top: -12,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10,
              width: 0,
              height: 0,
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: "20px solid var(--dv-danger, #A12B2B)",
              filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
            }}
          />

          {/* Wheel Graphic */}
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              border: "6px solid var(--dv-navy, #172343)",
              boxShadow: "0 10px 25px rgba(23, 35, 67, 0.18)",
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning ? "transform 3.2s cubic-bezier(0.15, 0.9, 0.2, 1)" : "none",
              overflow: "hidden",
              position: "relative",
            }}
          >
            {PRIZES.map((prize, idx) => {
              const angle = (360 / PRIZES.length) * idx;
              return (
                <div
                  key={prize.id}
                  style={{
                    position: "absolute",
                    width: "50%",
                    height: "50%",
                    top: "50%",
                    left: "50%",
                    transformOrigin: "0% 0%",
                    transform: `rotate(${angle}deg) skewY(${90 - 360 / PRIZES.length}deg)`,
                    backgroundColor: prize.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFFFFF",
                  }}
                >
                  <span
                    style={{
                      transform: `skewY(-${90 - 360 / PRIZES.length}deg) rotate(30deg) translate(25px, -15px)`,
                      fontSize: "0.65rem",
                      fontWeight: 800,
                      letterSpacing: 0,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {prize.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Center Hub */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 48,
              height: 48,
              borderRadius: "50%",
              backgroundColor: "var(--dv-paper, #FAF7F3)",
              border: "4px solid var(--dv-navy, #172343)",
              boxShadow: "0 4px 10px rgba(23, 35, 67, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.1rem",
              fontWeight: 800,
              color: "var(--dv-action, #7A4B60)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 3h12l4 6-10 13L2 9Z" />
              <path d="M11 3 8 9l4 13 4-13-3-6" />
              <path d="M2 9h20" />
            </svg>
          </div>
        </div>

        {/* Won Prize Notification */}
        {wonPrize && (
          <div
            style={{
              backgroundColor: "var(--dv-success-bg, #EFF8F3)",
              border: "1px solid rgba(39, 103, 73, 0.28)",
              borderRadius: 16,
              padding: "12px 18px",
              width: "100%",
              marginBottom: 16,
              animation: "fadeIn 0.3s ease",
            }}
          >
            <span style={{ fontSize: "0.78rem", color: "var(--dv-success, #276749)", fontWeight: 700, display: "block", letterSpacing: 0 }}>
              تبریک! شما برنده جایزه زیر شدید:
            </span>
            <span style={{ fontSize: "1rem", fontWeight: 800, color: "var(--dv-success, #276749)", display: "block", margin: "4px 0", letterSpacing: 0 }}>
              {wonPrize.label}
            </span>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
              <span style={{ fontSize: "0.72rem", color: "var(--dv-success, #276749)", letterSpacing: 0 }}>کد جایزه:</span>
              <kbd style={{ padding: "2px 8px", background: "#FFFFFF", borderRadius: 6, border: "1px solid rgba(39, 103, 73, 0.28)", fontWeight: 800, color: "var(--dv-success, #276749)" }}>
                {wonPrize.code}
              </kbd>
            </div>
          </div>
        )}

        {/* Spin Trigger Button */}
        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning}
          style={{
            width: "100%",
            minHeight: 46,
            padding: "12px",
            borderRadius: 14,
            background: isSpinning ? "var(--dv-muted, #705649)" : "linear-gradient(135deg, var(--dv-action, #7A4B60) 0%, var(--dv-navy, #172343) 100%)",
            color: "#FFFFFF",
            border: "none",
            fontSize: "0.95rem",
            fontWeight: 800,
            letterSpacing: 0,
            cursor: isSpinning ? "not-allowed" : "pointer",
            boxShadow: "0 8px 20px rgba(122, 75, 96, 0.3)",
            transition: "all 0.2s ease",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
          </svg>
          <span>{isSpinning ? "در حال چرخاندن گردونه..." : "چرخاندن گردونه شانس"}</span>
        </button>
      </div>
    </div>
  );
}
