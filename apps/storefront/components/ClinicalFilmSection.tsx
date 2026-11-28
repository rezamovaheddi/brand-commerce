"use client";

/**
 * ClinicalFilmSection — the film annex of the 3D shoppable catalog book.
 *
 * Gym round-006 (user request): place the three clinical mechanism animations
 * on the homepage in a catalog-oriented way. This section mounts directly
 * after <CatalogBookSection /> so it reads as the book's scientific appendix,
 * and each film links to the catalog shelf it explains.
 *
 * Perf: videos are click-to-play (poster uses the #t media fragment so the
 * browser paints one frame with preload="metadata" — no full-file download).
 * A11y: real <button> for play (44px), aria-labels in Persian, native controls
 * once playing; no autoplay, so prefers-reduced-motion is inherently honored.
 */

import { useCallback, useRef, useState } from "react";
import Link from "next/link";

interface ClinicalFilm {
  id: string;
  src: string;
  chapter: string;
  title: string;
  caption: string;
  catalogHref: string;
  catalogLabel: string;
}

const FILMS: ClinicalFilm[] = [
  {
    id: "delivery",
    src: "/videos/skin-delivery-mechanism.mp4",
    chapter: "فصل علمی • ۰۱",
    title: "تحویل مواد مؤثره در عمق پوست",
    caption:
      "از سطح اپیدرم تا مویرگ: مسیر جذب، رهایش اکسیژن و نقش سد دفاعی در رسیدن فرمولاسیون به هدف.",
    catalogHref: "/products?category=serums",
    catalogLabel: "مرتبط با قفسهٔ سرم‌های تخصصی",
  },
  {
    id: "carboxy",
    src: "/videos/carboxy-oxygenation-lab.mp4",
    chapter: "فصل علمی • ۰۲",
    title: "واکنش کارباکسی و اکسیژن‌رسانی سلولی",
    caption:
      "NaHCO₃ + اسید سیتریک در اتاق تمیز: رهایش CO₂، اثر بور و رساندن ویتامین‌های A/C/E و هیالورونیک به لایهٔ درم.",
    catalogHref: "/products",
    catalogLabel: "مرتبط با کل کاتالوگ مراقبت",
  },
  {
    id: "moa",
    src: "/videos/carboxygel-mechanism-of-action.mp4",
    chapter: "فصل علمی • ۰۳",
    title: "مکانیزم کامل اثر CarboxyGel®",
    caption:
      "اکسیژن‌رسانی، افزایش جریان خون، سنتز کلاژن و الاستین، یکدستی رنگ پوست و آبرسانی — با مقایسهٔ قبل/بعد.",
    catalogHref: "/products/ethereal-night-serum",
    catalogLabel: "مرتبط با سرم شب بازسازنده",
  },
];

export default function ClinicalFilmSection() {
  // Which film is actively playing (only one <video controls> mounted at a time).
  const [playingId, setPlayingId] = useState<string | null>(null);
  const playingRef = useRef<HTMLVideoElement | null>(null);

  const stopPlayback = useCallback(() => {
    setPlayingId(null);
  }, []);

  return (
    <section
      id="films"
      className="clinical-film-section dv-aurora dv-grain"
      aria-labelledby="clinical-film-heading"
      style={{
        padding: "72px 0 84px",
        background: "linear-gradient(180deg, rgba(216,200,188,0.16), rgba(250,247,243,0.9))",
      }}
    >
      <div className="dv-container" style={{ maxWidth: 1180, marginInline: "auto", paddingInline: 24 }}>
        <header style={{ textAlign: "center", marginBottom: 34 }}>
          <span
            className="dv-kicker"
            style={{ justifyContent: "center", display: "inline-flex", width: "100%" }}
          >
            CLINICAL FILM LIBRARY
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              marginTop: 12,
              padding: "6px 16px",
              borderRadius: 999,
              border: "1px solid var(--dv-sand, #D8C8BC)",
              background: "var(--dv-paper, #FAF7F3)",
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "var(--dv-muted, #6E5F52)",
            }}
          >
            📖 پیوستِ کتاب کاتالوگ — صفحات متحرک
          </span>
          <h2
            id="clinical-film-heading"
            style={{
              margin: "14px 0 10px",
              fontSize: "clamp(1.5rem, 3vw, 2.1rem)",
              fontWeight: 800,
              color: "var(--dv-ink, #172343)",
            }}
          >
            کتابخانهٔ علمی درمالایت
          </h2>
          <p style={{ margin: "0 auto", maxWidth: 640, color: "var(--dv-muted, #6E5F52)", lineHeight: 1.9 }}>
            سه انیمیشن بالینی از مکانیزم اثر فرمولاسیون‌ها — از تحویل مواد مؤثره تا اکسیژن‌رسانی سلولی و
            مقایسهٔ قبل/بعد. هر فیلم به قفسهٔ مرتبطش در کاتالوگ گره خورده است.
          </p>
        </header>

        <div
          className="clinical-film-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
            gap: 22,
          }}
        >
          {FILMS.map((film) => {
            const isPlaying = playingId === film.id;
            return (
              <article
                key={film.id}
                className="clinical-film-card dv-film-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: "var(--dv-radius-card, 18px)",
                  overflow: "hidden",
                  background: "var(--dv-paper, #FAF7F3)",
                  border: "1px solid var(--dv-sand, #D8C8BC)",
                  boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35,26,21,0.06))",
                }}
              >
                <div
                  className="dv-zoom dv-film-card__media"
                  style={{
                    position: "relative",
                    aspectRatio: "16 / 9",
                    background: "#1d1712",
                  }}
                >
                  {isPlaying ? (
                    <video
                      ref={playingRef}
                      src={film.src}
                      controls
                      autoPlay
                      playsInline
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <>
                      {/* Poster frame via media fragment — paints one frame cheaply */}
                      <video
                        src={`${film.src}#t=0.5`}
                        preload="metadata"
                        muted
                        playsInline
                        aria-hidden="true"
                        tabIndex={-1}
                        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <button
                        type="button"
                        onClick={() => setPlayingId(film.id)}
                        aria-label={`پخش انیمیشن: ${film.title}`}
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "linear-gradient(180deg, rgba(23,35,67,0.05), rgba(23,35,67,0.35))",
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 56,
                            height: 56,
                            borderRadius: 999,
                            background: "rgba(250,247,243,0.92)",
                            color: "var(--dv-ink, #172343)",
                            fontSize: 20,
                            boxShadow: "0 6px 18px rgba(23,35,67,0.28)",
                          }}
                        >
                          ▶
                        </span>
                      </button>
                      <span
                        style={{
                          position: "absolute",
                          top: 12,
                          insetInlineStart: 12,
                          padding: "4px 12px",
                          borderRadius: 999,
                          background: "rgba(250,247,243,0.9)",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: "var(--dv-ink, #172343)",
                        }}
                      >
                        {film.chapter}
                      </span>
                    </>
                  )}
                </div>

                <div style={{ padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  <h3 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "var(--dv-ink, #172343)" }}>
                    {film.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.85, color: "var(--dv-muted, #6E5F52)", flex: 1 }}>
                    {film.caption}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <Link
                      href={film.catalogHref}
                      className="dv-link"
                      style={{ fontSize: "0.86rem", fontWeight: 700 }}
                    >
                      {film.catalogLabel} ←
                    </Link>
                    {isPlaying ? (
                      <button
                        type="button"
                        onClick={stopPlayback}
                        style={{
                          minHeight: 44,
                          padding: "8px 16px",
                          borderRadius: 999,
                          border: "1px solid var(--dv-sand, #D8C8BC)",
                          background: "transparent",
                          color: "var(--dv-ink, #172343)",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        بستن فیلم
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
