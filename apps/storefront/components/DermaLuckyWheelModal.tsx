"use client";

import React, { useEffect, useState } from "react";
import { getSavedCustomerPhone, setSavedCustomerPhone } from "../lib/customer-prefs";
import { spinLoyaltyWheel } from "../lib/erp-client";

interface Prize {
  id: number;
  label: string;
  code: string;
  color: string;
  /** Slice label color — champagne slice needs dark text for AA contrast. */
  textColor: string;
}

const PRIZES: Prize[] = [
  { id: 1, label: "۱۰٪ تخفیف خرید", code: "WHEEL10", color: "var(--dv-plum, #5C2E42)", textColor: "var(--dv-canvas, #F9F7F4)" },
  { id: 2, label: "ارسال رایگان / ۲۵۰ هزار تومان", code: "FREESHIP", color: "var(--dv-plum-deep, #3D1F2D)", textColor: "var(--dv-canvas, #F9F7F4)" },
  { id: 3, label: "۵۰ امتیاز VIP", code: "VIP50", color: "var(--dv-champagne, #C9A875)", textColor: "var(--dv-plum-deep, #3D1F2D)" },
  { id: 4, label: "۱۵٪ تخفیف ویژه", code: "WHEEL15", color: "var(--dv-sage, #2B5E4B)", textColor: "var(--dv-canvas, #F9F7F4)" },
  { id: 5, label: "اعتبار نقدی ۱۰۰ هزار تومانی", code: "CASH100K", color: "var(--dv-plum-muted, #8A566C)", textColor: "var(--dv-canvas, #F9F7F4)" },
  { id: 6, label: "۲۵ امتیاز کلینیکی", code: "VIP25", color: "var(--dv-sage, #2B5E4B)", textColor: "var(--dv-canvas, #F9F7F4)" },
];

interface DermaLuckyWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerPhone?: string;
}

export default function DermaLuckyWheelModal({
  isOpen,
  onClose,
  customerPhone,
}: DermaLuckyWheelModalProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState<Prize | null>(null);
  const [spinError, setSpinError] = useState<string | null>(null);
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const initialPhone = (customerPhone || getSavedCustomerPhone() || "").trim();
    if (initialPhone) setPhone(initialPhone);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, customerPhone]);

  if (!isOpen) return null;

  const normalizePhone = (raw: string) =>
    raw.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();

  const handleSpin = async () => {
    if (isSpinning) return;
    const cleanPhone = normalizePhone(customerPhone || phone);
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setSpinError("برای چرخاندن گردونه شانس، وارد کردن شماره موبایل معتبر ۱۱ رقمی (مثلاً 09123456789) الزامی است.");
      return;
    }

    setIsSpinning(true);
    setWonPrize(null);
    setSpinError(null);

    try {
      setSavedCustomerPhone(cleanPhone);
      const res = await spinLoyaltyWheel(cleanPhone);
      const basePrize = PRIZES[res.prizeIndex] ?? PRIZES[0]!;
      const chosenPrize: Prize = { ...basePrize, label: res.label, code: res.code };

      const sliceAngle = 360 / PRIZES.length;
      // Each slice i spans [90 + i*60, 90 + (i+1)*60] deg clockwise from 12 o'clock;
      // center of slice i is at (90 + i*sliceAngle + sliceAngle/2) deg.
      const sliceCenterFromTop = 90 + res.prizeIndex * sliceAngle + sliceAngle / 2;
      const targetAngle = (360 - (sliceCenterFromTop % 360)) % 360;
      setRotation((prev) => (prev - (prev % 360)) + 1800 + targetAngle);

      setTimeout(() => {
        setIsSpinning(false);
        setWonPrize(chosenPrize);
        if (res.couponCode && typeof window !== "undefined") {
          localStorage.setItem("dermavia_v6_selected_coupon", res.couponCode);
        }
      }, 3200);
    } catch (err) {
      setIsSpinning(false);
      setSpinError(err instanceof Error ? err.message : "خطا در ارتباط با سرور گردونه شانس");
    }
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
        backgroundColor: "rgba(61, 31, 45, 0.62)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          backgroundColor: "var(--dv-paper, #FFFFFF)",
          borderRadius: 28,
          border: "1px solid var(--dv-sand, #E8E2DC)",
          boxShadow: "0 25px 50px -12px rgba(61, 31, 45, 0.3)",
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
            background: "var(--dv-surface, #F2EEE9)",
            border: "1px solid var(--dv-sand, #E8E2DC)",
            borderRadius: "50%",
            width: 44,
            height: 44,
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
            backgroundColor: "var(--dv-rose-mist, #F6EFF2)",
            color: "var(--dv-action, #5C2E42)",
            marginBottom: 8,
          }}
        >
          باشگاه مشتریان وفادار درمالایت
        </span>

        <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", marginBottom: 6, letterSpacing: 0 }}>
          گردونه جوایز و شانس درما کلاب
        </h3>
        <p style={{ fontSize: "0.82rem", color: "var(--dv-muted, #705649)", marginBottom: 12, letterSpacing: 0 }}>
          هر شماره موبایل در هر ۲۴ ساعت یک بار امکان چرخاندن گردونه و دریافت جوایز اختصاصی یا کد تخفیف را دارد!
        </p>

        {!customerPhone && (
          <div style={{ width: "100%", marginBottom: 10, textAlign: "right" }}>
            <label
              htmlFor="wheel-phone-input"
              style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)", marginBottom: 4 }}
            >
              شماره موبایل (الزامی — ثبت در حساب و محدودیت ۲۴ ساعته)
            </label>
            <input
              id="wheel-phone-input"
              type="tel"
              dir="ltr"
              aria-label="شماره موبایل برای چرخاندن گردونه"
              placeholder="09123456789"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (spinError) setSpinError(null);
              }}
              style={{
                width: "100%",
                minHeight: 42,
                padding: "0 12px",
                borderRadius: 12,
                border: "1px solid var(--dv-sand, #E8E2DC)",
                backgroundColor: "var(--dv-canvas, #F9F7F4)",
                fontSize: "0.86rem",
                textAlign: "center",
              }}
            />
          </div>
        )}

        {spinError && (
          <div
            role="alert"
            style={{
              width: "100%",
              padding: "8px 12px",
              borderRadius: 12,
              backgroundColor: "#FCEEEE",
              color: "#9E3B3B",
              fontSize: "0.8rem",
              fontWeight: 700,
              marginBottom: 10,
            }}
          >
            {spinError}
          </div>
        )}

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
              borderTop: "20px solid var(--dv-danger, #9E3B3B)",
              filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
            }}
          />

          {/* Wheel Graphic (SVG — zero quadrant clipping) */}
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              border: "6px solid var(--dv-navy, #3D1F2D)",
              boxShadow: "0 10px 25px rgba(61, 31, 45, 0.18)",
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning ? "transform 3.2s cubic-bezier(0.15, 0.9, 0.2, 1)" : "none",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <svg viewBox="0 0 260 260" width="100%" height="100%" style={{ display: "block" }}>
              {PRIZES.map((prize, idx) => {
                const sliceDeg = 360 / PRIZES.length;
                const startDeg = idx * sliceDeg - 90;
                const endDeg = startDeg + sliceDeg;
                const midDeg = startDeg + sliceDeg / 2;
                const toRad = (d: number) => (d * Math.PI) / 180;
                const r = 130;
                const x1 = 130 + r * Math.cos(toRad(startDeg));
                const y1 = 130 + r * Math.sin(toRad(startDeg));
                const x2 = 130 + r * Math.cos(toRad(endDeg));
                const y2 = 130 + r * Math.sin(toRad(endDeg));
                const pathData = `M 130 130 L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
                const textR = 80;
                const tx = 130 + textR * Math.cos(toRad(midDeg));
                const ty = 130 + textR * Math.sin(toRad(midDeg));
                const words = prize.label.split(" ");
                const midWord = Math.ceil(words.length / 2);
                const line1 = words.slice(0, midWord).join(" ");
                const line2 = words.slice(midWord).join(" ");
                return (
                  <g key={prize.id}>
                    <path d={pathData} fill={prize.color} stroke="rgba(61,31,45,0.12)" strokeWidth="1" />
                    <text
                      x={tx}
                      y={ty}
                      fill={prize.textColor}
                      fontSize="9.5"
                      fontWeight="800"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midDeg + 90}, ${tx}, ${ty})`}
                    >
                      {line2 ? (
                        <>
                          <tspan x={tx} dy="-5">{line1}</tspan>
                          <tspan x={tx} dy="12">{line2}</tspan>
                        </>
                      ) : (
                        line1
                      )}
                    </text>
                  </g>
                );
              })}
            </svg>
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
              backgroundColor: "var(--dv-paper, #FFFFFF)",
              border: "4px solid var(--dv-navy, #3D1F2D)",
              boxShadow: "0 4px 10px rgba(61, 31, 45, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.1rem",
              fontWeight: 800,
              color: "var(--dv-action, #5C2E42)",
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
              backgroundColor: "var(--dv-success-bg, #EBF3EF)",
              border: "1px solid rgba(43, 94, 75, 0.28)",
              borderRadius: 16,
              padding: "12px 18px",
              width: "100%",
              marginBottom: 16,
              animation: "fadeIn 0.3s ease",
            }}
          >
            <span style={{ fontSize: "0.78rem", color: "var(--dv-success, #2B5E4B)", fontWeight: 700, display: "block", letterSpacing: 0 }}>
              تبریک! شما برنده جایزه زیر شدید:
            </span>
            <span style={{ fontSize: "1rem", fontWeight: 800, color: "var(--dv-success, #2B5E4B)", display: "block", margin: "4px 0", letterSpacing: 0 }}>
              {wonPrize.label}
            </span>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
              <span style={{ fontSize: "0.72rem", color: "var(--dv-success, #2B5E4B)", letterSpacing: 0 }}>کد جایزه:</span>
              <kbd style={{ padding: "2px 8px", background: "var(--dv-paper, #FFFFFF)", borderRadius: 6, border: "1px solid rgba(43, 94, 75, 0.28)", fontWeight: 800, color: "var(--dv-success, #2B5E4B)" }}>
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
            background: isSpinning ? "var(--dv-muted, #705649)" : "linear-gradient(135deg, var(--dv-action, #5C2E42) 0%, var(--dv-navy, #3D1F2D) 100%)",
            color: "var(--dv-canvas, #F9F7F4)",
            border: "none",
            fontSize: "0.95rem",
            fontWeight: 800,
            letterSpacing: 0,
            cursor: isSpinning ? "not-allowed" : "pointer",
            boxShadow: "0 8px 20px rgba(92, 46, 66, 0.3)",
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
