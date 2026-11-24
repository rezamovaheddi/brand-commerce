import HomeHero from "../components/HomeHero";
import CategoryGrid from "../components/CategoryGrid";
import SpecialOffers from "../components/SpecialOffers";
import RoutineBundleCard from "../components/RoutineBundleCard";
import WhyDermatologists from "../components/WhyDermatologists";
import ClinicalTrustSection from "../components/ClinicalTrustSection";
import BookCatalog from "../components/BookCatalog";
import RecentlyViewed from "../components/RecentlyViewed";
import DermaClubBanner from "../components/DermaClubBanner";

export default function HomePage() {
  return (
    <>
      {/* 1. Cinematic Dermalight Hero Section (4-Variant Switcher + Drip Canopy + Swatches) */}
      <HomeHero />

      {/* 2. Product Categories Grid (5 Medical Iconography Categories) */}
      <CategoryGrid />

      {/* 3. Special Offers & Clinical Product Showcase (with 3D Tilt, Quick View & Compare) */}
      <SpecialOffers />

      {/* 4. Three-Step Synergy Routine Bundle (15% Clinical Cross-Sell Discount) */}
      <RoutineBundleCard />

      {/* 5. Why Dermatologists Choose Dermalight (Scientific Pillars) */}
      <WhyDermatologists />

      {/* 6. Gold Standard Clinical Trust & Guarantees (TTAC, Cold Chain, Pharmacopeia) */}
      <ClinicalTrustSection />

      {/* 7. Interactive 3D Shoppable Editorial Book Catalog Spread */}
      <BookCatalog />

      {/* 8. Recently Viewed Formulations Shelf */}
      <RecentlyViewed />

      {/* 9. Derma Club Loyalty VIP Banner & Lucky Wheel Rewards */}
      <DermaClubBanner />
    </>
  );
}
