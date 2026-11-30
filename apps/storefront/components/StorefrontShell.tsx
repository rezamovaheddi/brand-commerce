"use client";

import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Header from "./Header";
import CartDrawer from "./CartDrawer";
import SkinConsultationModal from "./SkinConsultationModal";
import { CanopyProvider } from "./CanopyContext";
import { CmsProvider, FrontendAdminBar, useCms } from "./CmsContext";
import { CompareProvider } from "./CompareContext";
import FloatingCompareBar from "./FloatingCompareBar";
import CommandPalette from "./CommandPalette";
import DermaBotChatWidget from "./DermaBotChatWidget";
import MobileBottomNav from "./MobileBottomNav";
import DermaLuckyWheelModal from "./DermaLuckyWheelModal";

function LiveAnnouncementStrip() {
  return <FrontendAdminBar inAnnouncementStack={false} />;
}

export default function StorefrontShell({ children }: { children: ReactNode }) {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [isWheelOpen, setIsWheelOpen] = useState(false);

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
    <CmsProvider>
      <CanopyProvider>
        <CompareProvider>
          <Header onOpenConsultation={() => setIsConsultationOpen(true)} />

          <LiveAnnouncementStrip />

          <main id="main">
            {children}
          </main>

          <CartDrawer />
          <MobileBottomNav />
          <FloatingCompareBar />
          <DermaBotChatWidget />
          <CommandPalette />

          <SkinConsultationModal
            isOpen={isConsultationOpen}
            onClose={() => setIsConsultationOpen(false)}
          />

          <DermaLuckyWheelModal
            isOpen={isWheelOpen}
            onClose={() => setIsWheelOpen(false)}
          />
        </CompareProvider>
      </CanopyProvider>
    </CmsProvider>
  );
}
