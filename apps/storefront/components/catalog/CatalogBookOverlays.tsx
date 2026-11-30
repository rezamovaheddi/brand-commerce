"use client";

import { useMemo, useState } from "react";
import type { SpreadEntry } from "../../lib/catalogBookData";

export type ActiveDrawer = "outline" | "thumbnails" | "search" | null;

/**
 * Synthesize a soft, realistic paper-turn sound via Web Audio API without external audio files.
 */
export function playPageFlipSound() {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const duration = 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.24;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(650, ctx.currentTime + duration);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.onended = () => {
      void ctx.close();
    };
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

interface CatalogDrawerProps {
  activeDrawer: ActiveDrawer;
  spreads: SpreadEntry[];
  spreadIndex: number;
  onSelectSpread: (index: number) => void;
  onClose: () => void;
}

export function CatalogDrawer({
  activeDrawer,
  spreads,
  spreadIndex,
  onSelectSpread,
  onClose,
}: CatalogDrawerProps) {
  const [query, setQuery] = useState("");

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return spreads
      .map((spread, idx) => {
        const haystack = [
          spread.chapter,
          spread.outlineTitle,
          spread.rightTitle,
          spread.rightLead,
          spread.rightHighlightTitle,
          spread.leftTitle,
          spread.leftLead,
          ...spread.rightBullets,
          ...spread.keywords,
          ...spread.leftProducts.map((p) => `${p.name} ${p.desc}`),
          ...spread.shelfItems.map((s) => `${s.name} ${s.role} ${s.sku}`),
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(q)) return null;
        return {
          index: idx,
          spread,
          snippet: spread.rightLead,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [query, spreads]);

  if (!activeDrawer) return null;

  const titleMap: Record<Exclude<ActiveDrawer, null>, string> = {
    outline: "فهرست مطالب کاتالوگ",
    thumbnails: "پیش‌نمایش صفحات",
    search: "جستجو در کاتالوگ",
  };

  return (
    <aside
      aria-label={titleMap[activeDrawer]}
      style={{
        position: "absolute",
        top: 12,
        right: 12,
        bottom: 76,
        width: "min(320px, calc(100% - 24px))",
        zIndex: 25,
        background: "rgba(249, 247, 244, 0.96)",
        backdropFilter: "blur(14px)",
        borderRadius: 20,
        border: "1px solid var(--dv-sand, #E8E2DC)",
        boxShadow: "0 20px 48px rgba(61, 31, 45, 0.14)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          borderBottom: "1px solid var(--dv-sand, #E8E2DC)",
          background: "rgba(242, 238, 233, 0.55)",
        }}
      >
        <strong style={{ fontSize: "0.9rem", color: "var(--dv-navy, #3D1F2D)" }}>
          {titleMap[activeDrawer]}
        </strong>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنل"
          style={{
            width: 34,
            height: 34,
            borderRadius: 999,
            border: "1px solid var(--dv-sand, #E8E2DC)",
            background: "#FFFFFF",
            color: "var(--dv-navy, #3D1F2D)",
            cursor: "pointer",
            fontWeight: 700,
            display: "grid",
            placeItems: "center",
          }}
        >
          ✕
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 14 }}>
        {activeDrawer === "outline" && (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {spreads.map((s, idx) => {
              const active = idx === spreadIndex;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSpread(idx)}
                    style={{
                      width: "100%",
                      textAlign: "right",
                      padding: "11px 13px",
                      borderRadius: 14,
                      border: active
                        ? "1.5px solid var(--dv-action, #5C2E42)"
                        : "1px solid var(--dv-sand, #E8E2DC)",
                      background: active ? "rgba(92, 46, 66, 0.1)" : "#FFFFFF",
                      cursor: "pointer",
                      display: "grid",
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          color: "var(--dv-action, #5C2E42)",
                        }}
                      >
                        {s.chapter}
                      </span>
                      <span
                        style={{
                          fontSize: "0.7rem",
                          color: "var(--dv-muted, #705649)",
                          fontWeight: 700,
                        }}
                      >
                        {s.rightPageNum} - {s.leftPageNum}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: "0.84rem",
                        fontWeight: 800,
                        color: "var(--dv-navy, #3D1F2D)",
                      }}
                    >
                      {s.outlineTitle}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {activeDrawer === "thumbnails" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {spreads.map((s, idx) => {
              const active = idx === spreadIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectSpread(idx)}
                  style={{
                    padding: 8,
                    borderRadius: 14,
                    border: active
                      ? "2px solid var(--dv-action, #5C2E42)"
                      : "1px solid var(--dv-sand, #E8E2DC)",
                    background: "#FFFFFF",
                    cursor: "pointer",
                    textAlign: "right",
                    display: "grid",
                    gap: 6,
                    boxShadow: active ? "0 8px 20px rgba(92, 46, 66, 0.18)" : "none",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 4,
                      background: "var(--dv-canvas, #F9F7F4)",
                      padding: 6,
                      borderRadius: 10,
                      minHeight: 74,
                      alignItems: "center",
                    }}
                  >
                    <div style={{ display: "grid", placeItems: "center" }}>
                      <img
                        src={s.rightImage}
                        alt=""
                        width={32}
                        height={32}
                        style={{ width: 32, height: 32, objectFit: "contain" }}
                      />
                    </div>
                    <div
                      style={{
                        borderRight: "1px solid var(--dv-sand, #E8E2DC)",
                        paddingRight: 4,
                        fontSize: "0.62rem",
                        lineHeight: 1.35,
                        color: "var(--dv-navy, #3D1F2D)",
                        fontWeight: 700,
                      }}
                    >
                      {s.rightTitle}
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "0.7rem",
                      color: active ? "var(--dv-action, #5C2E42)" : "var(--dv-muted, #705649)",
                      fontWeight: 700,
                    }}
                  >
                    <span>گستره {idx + 1}</span>
                    <span>{s.rightPageNum}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {activeDrawer === "search" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="نام محصول، ترکیب یا فصل..."
                aria-label="عبارت جستجو در کاتالوگ"
                style={{
                  flex: 1,
                  minHeight: 40,
                  padding: "8px 12px",
                  borderRadius: 12,
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  background: "#FFFFFF",
                  fontSize: "0.84rem",
                  color: "var(--dv-navy, #3D1F2D)",
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  style={{
                    minHeight: 40,
                    paddingInline: 12,
                    borderRadius: 12,
                    border: "1px solid var(--dv-sand, #E8E2DC)",
                    background: "var(--dv-surface, #F2EEE9)",
                    color: "var(--dv-navy, #3D1F2D)",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  پاک‌کردن
                </button>
              )}
            </div>

            {query.trim() ? (
              <>
                <p style={{ fontSize: "0.76rem", color: "var(--dv-muted, #705649)", margin: 0 }}>
                  {searchResults.length > 0
                    ? `${searchResults.length} نتیجه یافت شد`
                    : "نتیجه‌ای یافت نشد — واژه دیگری را امتحان کنید."}
                </p>
                <div style={{ display: "grid", gap: 8 }}>
                  {searchResults.map((res) => (
                    <button
                      key={res.spread.id}
                      type="button"
                      onClick={() => onSelectSpread(res.index)}
                      style={{
                        textAlign: "right",
                        padding: "10px 12px",
                        borderRadius: 14,
                        border: "1px solid var(--dv-sand, #E8E2DC)",
                        background: "#FFFFFF",
                        cursor: "pointer",
                        display: "grid",
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          color: "var(--dv-action, #5C2E42)",
                        }}
                      >
                        گستره {res.index + 1} • {res.spread.chapter}
                      </span>
                      <strong style={{ fontSize: "0.84rem", color: "var(--dv-navy, #3D1F2D)" }}>
                        {res.spread.rightTitle}
                      </strong>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--dv-muted, #705649)",
                          lineHeight: 1.5,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {res.snippet}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {["هیالورونیک", "ویتامین C", "سرامید", "ضدآفتاب", "شبانه", "INCI"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 999,
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                      background: "#FFFFFF",
                      color: "var(--dv-navy, #3D1F2D)",
                      fontSize: "0.76rem",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

interface CatalogShareModalProps {
  open: boolean;
  spreadIndex: number;
  spreadLabel: string;
  onClose: () => void;
}

export function CatalogShareModal({
  open,
  spreadIndex,
  spreadLabel,
  onClose,
}: CatalogShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}#catalog-spread=${spreadIndex + 1}`
      : `#catalog-spread=${spreadIndex + 1}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="اشتراک‌گذاری کاتالوگ"
      onClick={onClose}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 35,
        background: "rgba(61, 31, 45, 0.36)",
        backdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(440px, 100%)",
          background: "#FFFFFF",
          borderRadius: 22,
          border: "1px solid var(--dv-sand, #E8E2DC)",
          boxShadow: "0 24px 64px rgba(61, 31, 45, 0.24)",
          padding: 20,
          display: "grid",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <strong style={{ fontSize: "0.96rem", color: "var(--dv-navy, #3D1F2D)" }}>
            اشتراک‌گذاری صفحه کاتالوگ
          </strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            style={{
              width: 34,
              height: 34,
              borderRadius: 999,
              border: "1px solid var(--dv-sand, #E8E2DC)",
              background: "#FFFFFF",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--dv-muted, #705649)" }}>
          {spreadLabel}
        </p>

        <textarea
          readOnly
          value={shareUrl}
          rows={2}
          aria-label="لینک مستقیم صفحه"
          style={{
            width: "100%",
            padding: 10,
            borderRadius: 12,
            border: "1px solid var(--dv-sand, #E8E2DC)",
            background: "#FFFFFF",
            fontSize: "0.78rem",
            color: "var(--dv-navy, #3D1F2D)",
            direction: "ltr",
            resize: "none",
          }}
        />

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "space-between" }}>
          <button
            type="button"
            onClick={handleCopy}
            style={{
              minHeight: 40,
              padding: "8px 18px",
              borderRadius: 999,
              border: "none",
              background: "var(--dv-action, #5C2E42)",
              color: "#FFFFFF",
              fontSize: "0.82rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {copied ? "✓ لینک کپی شد" : "کپی لینک مستقیم"}
          </button>

          <div style={{ display: "flex", gap: 8 }}>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${spreadLabel} — ${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                minHeight: 40,
                padding: "8px 14px",
                borderRadius: 999,
                border: "1px solid var(--dv-sand, #E8E2DC)",
                background: "#FFFFFF",
                color: "var(--dv-navy, #3D1F2D)",
                fontSize: "0.78rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                textDecoration: "none",
              }}
            >
              واتساپ
            </a>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(spreadLabel)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                minHeight: 40,
                padding: "8px 14px",
                borderRadius: 999,
                border: "1px solid var(--dv-sand, #E8E2DC)",
                background: "#FFFFFF",
                color: "var(--dv-navy, #3D1F2D)",
                fontSize: "0.78rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                textDecoration: "none",
              }}
            >
              تلگرام
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
