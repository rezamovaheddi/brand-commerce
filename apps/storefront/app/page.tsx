import HomeHero from "../components/HomeHero";
import HomeQuickNav from "../components/HomeQuickNav";
import BrandStatement from "../components/BrandStatement";
import CatalogBookSection from "../components/CatalogBookSection";
import ClinicalFilmSection from "../components/ClinicalFilmSection";
import CategoryGrid from "../components/CategoryGrid";
import SpecialOffers from "../components/SpecialOffers";
import RoutineBundleCard from "../components/RoutineBundleCard";
import WhyDermatologists from "../components/WhyDermatologists";
import ClinicalTrustSection from "../components/ClinicalTrustSection";
import RecentlyViewed from "../components/RecentlyViewed";
import DermaClubBanner from "../components/DermaClubBanner";
import "../styles/home-upgrade.css";

export default function HomePage() {
  return (
    <>
      {/* 1. Cinematic Dermalight Hero Section (4-Variant Switcher + ScrollTrigger + Swatches) */}
      <HomeHero />

      {/* 1.5 Wayfinding strip — sticky glass section index + certification proof (round-009/010) */}
      <HomeQuickNav />

      {/* 1.7 Editorial brand statement — clinical promise + verifiable proof chips (round-010) */}
      <BrandStatement />

      {/* 2. Interactive Three.js 3D Shoppable Open-Book Catalog */}
      <div id="catalog-book">
        <CatalogBookSection />
      </div>

      {/* 2.5 Clinical Film Annex — the book's animated mechanism pages (catalog-linked) */}
      <ClinicalFilmSection />

      {/* 3. Product Categories Grid (5 Medical Iconography Categories) */}
      <div id="categories">
        <CategoryGrid />
      </div>

      {/* 4. Special Offers & Clinical Product Showcase (with 3D Tilt, Quick View & Compare) */}
      <div id="offers">
        <SpecialOffers />
      </div>

      {/* 5. Three-Step Synergy Routine Bundle (15% Clinical Cross-Sell Discount) */}
      <div id="routine">
        <RoutineBundleCard />
      </div>

      {/* 6. Why Dermatologists Choose Dermalight (Scientific Pillars) */}
      <div id="why">
        <WhyDermatologists />
      </div>

      {/* 7. Gold Standard Clinical Trust & Guarantees (TTAC, Cold Chain, Pharmacopeia) */}
      <div id="trust">
        <ClinicalTrustSection />
      </div>

      {/* 8. Recently Viewed Formulations Shelf */}
      <RecentlyViewed />

      {/* 9. Derma Club Loyalty VIP Banner & Lucky Wheel Rewards */}
      <div id="club">
        <DermaClubBanner />
      </div>
    </>
  );
}
