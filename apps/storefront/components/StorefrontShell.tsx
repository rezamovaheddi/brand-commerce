"use client";

import { useState, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import CreamCanopy from "./CreamCanopy";
import StardustCanvas from "./StardustCanvas";
import CartDrawer from "./CartDrawer";
import FloatingDock from "./FloatingDock";
import SkinConsultationModal from "./SkinConsultationModal";
import { CanopyProvider } from "./CanopyContext";
import { CompareProvider } from "./CompareContext";
import FloatingCompareBar from "./FloatingCompareBar";
import CommandPalette from "./CommandPalette";
import DermaBotChatWidget from "./DermaBotChatWidget";
import MobileBottomNav from "./MobileBottomNav";
import DermaLuckyWheelModal from "./DermaLuckyWheelModal";

export default function StorefrontShell({ children }: { children: ReactNode }) {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  // Event listener for opening lucky wheel from banners or gamification CTAs
  useEffect(() => {
    function handleOpenWheel() {
      setIsWheelOpen(true);
    }
    window.addEventListener("dermalight:open-lucky-wheel", handleOpenWheel);
    return () => {
      window.removeEventListener("dermalight:open-lucky-wheel", handleOpenWheel);
    };
  }, []);

  return (
    <CanopyProvider>
      <CompareProvider>
        {/* 2D Canvas Cosmic Particle Stardust Layer (Home Hero only) */}
        {isHome && <StardustCanvas />}

        {/* 3D Cream Drip Canopy (Home Hero only) */}
        {isHome && <CreamCanopy />}

        {/* Frosted Cream Capsule Header */}
        <Header onOpenConsultation={() => setIsConsultationOpen(true)} />

        {/* Main Content */}
        <main id="main">
          {children}
        </main>

        {/* Global Slide-over Luxury Cart Drawer */}
        <CartDrawer />

        {/* Floating 4-Button Bottom Dock (Desktop) */}
        <FloatingDock onOpenConsultation={() => setIsConsultationOpen(true)} />

        {/* Mobile Ergonomic 5-Item Bottom Nav (< 768px) */}
        <MobileBottomNav />

        {/* Floating Formulation Compare Bar (Active when products queued) */}
        <FloatingCompareBar />

        {/* DermaBot AI Skin Consultant Chat Widget */}
        <DermaBotChatWidget />

        {/* Global Spotlight Command Palette (Cmd+K / Ctrl+K) */}
        <CommandPalette />

        {/* Smart Skin Consultation Quiz Modal */}
        <SkinConsultationModal
          isOpen={isConsultationOpen}
          onClose={() => setIsConsultationOpen(false)}
        />

        {/* DermaClub VIP Lucky Rewards Wheel Modal */}
        <DermaLuckyWheelModal
          isOpen={isWheelOpen}
          onClose={() => setIsWheelOpen(false)}
        />
      </CompareProvider>
    </CanopyProvider>
  );
}
