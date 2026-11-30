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
  const pathname = usePathname();
  const { blocks } = useCms();
  const isHome = pathname === "/";
  const ann = blocks["site.announcement"] as
    | { active?: boolean; textFa?: string; badgeFa?: string; ctaLabelFa?: string; ctaHref?: string }
    | undefined;

  if (ann && ann.active === false) {
    return <FrontendAdminBar inAnnouncementStack={false} />;
  }

  if (isHome && !ann?.textFa) {
    return <FrontendAdminBar inAnnouncementStack={false} />;
  }

  return (
    <>
      <div
        className="dv-preview-strip"
        style={{
          position: "relative",
          zIndex: 20,
          marginTop: "clamp(80px, 9vw, 98px)",
          textAlign: "center",
          letterSpacing: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        {ann?.badgeFa && (
          <span style={{ padding: "2px 8px", borderRadius: 999, background: "rgba(92, 46, 66, 0.14)", color: "var(--dv-plum)", fontWeight: 700, fontSize: "0.74rem" }}>
            {ann.badgeFa}
          </span>
        )}
        <span>
          {ann?.textFa ||
            "نسخه پیش‌نمایش — محتوای برند، ادعاهای محصول، اطلاعات علمی و کانال‌های تماس باید با اسناد رسمی تأیید شوند."}
        </span>
        {ann?.ctaHref && ann?.ctaLabelFa && (
          <Link href={ann.ctaHref} style={{ color: "var(--dv-plum)", fontWeight: 700, textDecoration: "underline", fontSize: "0.8rem" }}>
            {ann.ctaLabelFa}
          </Link>
        )}
      </div>
      <FrontendAdminBar inAnnouncementStack />
    </>
  );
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
