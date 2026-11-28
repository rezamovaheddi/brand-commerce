import HomeHero from "../components/HomeHero";
import CatalogBookSection from "../components/CatalogBookSection";
import ClinicalFilmSection from "../components/ClinicalFilmSection";
import CategoryGrid from "../components/CategoryGrid";
import SpecialOffers from "../components/SpecialOffers";
import RoutineBundleCard from "../components/RoutineBundleCard";
import WhyDermatologists from "../components/WhyDermatologists";
import ClinicalTrustSection from "../components/ClinicalTrustSection";
import RecentlyViewed from "../components/RecentlyViewed";
import DermaClubBanner from "../components/DermaClubBanner";

export default function HomePage() {
  return (
    <>
      {/* 1. Cinematic Dermalight Hero Section (4-Variant Switcher + ScrollTrigger + Swatches) */}
      <HomeHero />

      {/* 2. Interactive Three.js 3D Shoppable Open-Book Catalog */}
      <CatalogBookSection />

      {/* 2.5 Clinical Film Annex — the book's animated mechanism pages (catalog-linked) */}
      <ClinicalFilmSection />

      {/* 3. Product Categories Grid (5 Medical Iconography Categories) */}
      <CategoryGrid />

      {/* 4. Special Offers & Clinical Product Showcase (with 3D Tilt, Quick View & Compare) */}
      <SpecialOffers />

      {/* 5. Three-Step Synergy Routine Bundle (15% Clinical Cross-Sell Discount) */}
      <RoutineBundleCard />

      {/* 6. Why Dermatologists Choose Dermalight (Scientific Pillars) */}
      <WhyDermatologists />

      {/* 7. Gold Standard Clinical Trust & Guarantees (TTAC, Cold Chain, Pharmacopeia) */}
      <ClinicalTrustSection />

      {/* 8. Recently Viewed Formulations Shelf */}
      <RecentlyViewed />

      {/* 9. Derma Club Loyalty VIP Banner & Lucky Wheel Rewards */}
      <DermaClubBanner />
    </>
  );
}
