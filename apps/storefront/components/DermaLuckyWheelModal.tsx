"use client";

import React, { useState } from "react";

interface Prize {
  id: number;
  label: string;
  code: string;
  color: string;
}

const PRIZES: Prize[] = [
  { id: 1, label: "۱۰٪ تخفیف خرید", code: "DERMA10", color: "#763E75" },
  { id: 2, label: "ارسال رایگان", code: "FREESHIP", color: "#1A2254" },
  { id: 3, label: "سمپل هدیه سرم B5", code: "GIFT-B5", color: "#D97706" },
  { id: 4, label: "۵۰ امتیاز VIP", code: "VIP50", color: "#059669" },
  { id: 5, label: "اعتبار نقدی", code: "CREDIT100K", color: "#7C3AED" },
  { id: 6, label: "مشاوره اختصاصی", code: "FREE-CONSULT", color: "#DB2777" },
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
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          backgroundColor: "#FFFFFF",
          borderRadius: 28,
          border: "1px solid #E2E8F0",
          boxShadow: "0 25px 50px -12px rgba(26, 34, 84, 0.3)",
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
            background: "#F1F5F9",
            border: "none",
            borderRadius: "50%",
            width: 32,
            height: 32,
            fontSize: "0.9rem",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#64748B",
          }}
        >
          ✕
        </button>

        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 800,
            padding: "3px 10px",
            borderRadius: 9999,
            backgroundColor: "#F3E8FF",
            color: "#763E75",
            marginBottom: 8,
          }}
        >
          باشگاه مشتریان وفادار درمالایت
        </span>

        <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#1A2254", marginBottom: 6 }}>
          گردونه جوایز و شانس درما کلاب
        </h3>
        <p style={{ fontSize: "0.82rem", color: "#64748B", marginBottom: 20 }}>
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
              borderTop: "20px solid #EF4444",
              filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
            }}
          />

          {/* Wheel Graphic */}
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              border: "6px solid #1A2254",
              boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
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
              backgroundColor: "#FFFFFF",
              border: "4px solid #1A2254",
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.1rem",
              fontWeight: 800,
              color: "#763E75",
            }}
          >
            💎
          </div>
        </div>

        {/* Won Prize Notification */}
        {wonPrize && (
          <div
            style={{
              backgroundColor: "#ECFDF5",
              border: "1px solid #A7F3D0",
              borderRadius: 16,
              padding: "12px 18px",
              width: "100%",
              marginBottom: 16,
              animation: "fadeIn 0.3s ease",
            }}
          >
            <span style={{ fontSize: "0.78rem", color: "#065F46", fontWeight: 700, display: "block" }}>
              🎉 تبریک! شما برنده جایزه زیر شدید:
            </span>
            <span style={{ fontSize: "1rem", fontWeight: 800, color: "#047857", display: "block", margin: "4px 0" }}>
              {wonPrize.label}
            </span>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
              <span style={{ fontSize: "0.72rem", color: "#065F46" }}>کد جایزه:</span>
              <kbd style={{ padding: "2px 8px", background: "#FFFFFF", borderRadius: 6, border: "1px solid #A7F3D0", fontWeight: 800, color: "#047857" }}>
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
            padding: "12px",
            borderRadius: 14,
            background: isSpinning ? "#94A3B8" : "linear-gradient(135deg, #763E75 0%, #1A2254 100%)",
            color: "#FFFFFF",
            border: "none",
            fontSize: "0.95rem",
            fontWeight: 800,
            cursor: isSpinning ? "not-allowed" : "pointer",
            boxShadow: "0 8px 20px rgba(118, 62, 117, 0.3)",
            transition: "all 0.2s ease",
          }}
        >
          {isSpinning ? "در حال چرخاندن گردونه..." : "چرخاندن گردونه شانس ✨"}
        </button>
      </div>
    </div>
  );
}
