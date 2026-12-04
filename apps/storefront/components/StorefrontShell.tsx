"use client";

import { useState, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import CartDrawer from "./CartDrawer";
import SkinConsultationModal from "./SkinConsultationModal";
import { CanopyProvider } from "./CanopyContext";
import { CmsProvider, FrontendAdminBar } from "./CmsContext";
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
  const pathname = usePathname();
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

  // The backoffice brings its own navigation (BackofficeWorkspaceShell). The floating
  // storefront navbar, the mobile tab bar and the shopping widgets would cover it and
  // fight over Ctrl+K, so they are not rendered on /admin routes. Contexts stay available.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return (
      <CmsProvider>
        <CanopyProvider>
          <CompareProvider>
            <main id="main">{children}</main>
          </CompareProvider>
        </CanopyProvider>
      </CmsProvider>
    );
  }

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
