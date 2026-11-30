"use client";

import Link from "next/link";

interface ShowcaseItem {
  id: string;
  brand: string;
  titleFa: string;
  baseImage: string;
  colorImage: string;
  href: string;
  alt: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "clinique-gel",
    brand: "CLINIQUE",
    titleFa: "ژل آبرسان دراماتیکالی کلینیک",
    baseImage: "/images/showcase/clinique-gel.png",
    colorImage: "/images/showcase/clinique-gel-color.png",
    href: "/products?category=moisturizers",
    alt: "Clinique Dramatically Different Moisturizing Gel",
  },
  {
    id: "ribeskin-carboxy",
    brand: "RIBESKIN",
    titleFa: "ژل کربوکسی‌تراپی CO2 صورت و بدن",
    baseImage: "/images/showcase/ribeskin-carboxy.png",
    colorImage: "/images/showcase/ribeskin-carboxy-color.png",
    href: "/products",
    alt: "Ribeskin CO2 Carboxy Combo Gel Facial & Body",
  },
  {
    id: "ordinary-peeling",
    brand: "The Ordinary",
    titleFa: "سرم لایه‌بردار AHA 30% + BHA 2%",
    baseImage: "/images/showcase/ordinary-peeling.png",
    colorImage: "/images/showcase/ordinary-peeling-color.png",
    href: "/products?category=serums",
    alt: "The Ordinary AHA 30% + BHA 2% Peeling Solution",
  },
  {
    id: "garnier-micellar",
    brand: "GARNIER",
    titleFa: "میسلار واتر دوفاز پاک‌کننده گارنیر",
    baseImage: "/images/showcase/garnier-micellar.png",
    colorImage: "/images/showcase/garnier-micellar-color.png",
    href: "/products?category=cleansers",
    alt: "Garnier SkinActive Micellar Oil-Infused Cleansing Water",
  },
];

export default function HeroProductShowcase() {
  return (
    <section
      id="featured-gallery"
      className="dv-hero-showcase"
      aria-label="منتخب محصولات کلینیکی"
    >
      <div className="dv-hero-showcase__container">
        <div className="dv-hero-showcase__grid">
          {SHOWCASE_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="dv-hero-showcase__card"
              aria-label={`${item.brand} — ${item.titleFa}`}
            >
              <span className="dv-hero-showcase__base-layer">
                <img
                  src={item.baseImage}
                  alt={item.alt}
                  className="dv-hero-showcase__img"
                  loading="eager"
                />
              </span>
              <span className="dv-hero-showcase__color-layer" aria-hidden="true">
                <img
                  src={item.colorImage}
                  alt=""
                  className="dv-hero-showcase__img"
                  loading="eager"
                />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
