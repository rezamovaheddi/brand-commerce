"use client";

/**
 * Reveal — scroll-reveal wrapper (round-010 premium layer).
 * Toggles .dv-reveal--in via one shared IntersectionObserver; the visual
 * behavior lives entirely in premium.css. Reduced-motion users see the
 * content immediately (CSS override) — the observer is harmless either way.
 */

import { useEffect, useRef, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Stagger delay in ms (maps to --dv-reveal-delay). */
  delay?: number;
  className?: string;
  as?: "div" | "section";
};

export default function Reveal({ children, delay = 0, className, as = "div" }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("dv-reveal--in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("dv-reveal--in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as;
  return (
    <Tag
      ref={ref}
      className={["dv-reveal", className].filter(Boolean).join(" ")}
      style={delay ? ({ "--dv-reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
