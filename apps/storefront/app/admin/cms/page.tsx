import { Suspense } from "react";
import { Loader2, Sparkles } from "lucide-react";
import CmsStudioWorkspace from "../../../components/admin/CmsStudioWorkspace";

export const metadata = {
  title: "استودیو یکپارچه تولید محتوا و سئو (CMS) | درمالایت",
  description: "مدیریت صفحات بلوک‌ساز، مجله علمی، سئوی فارسی، تم DTCG، منوها و ادعاهای کلینیکی متصل به دیتابیس.",
};

export default function AdminCmsPage() {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          style={{
            minHeight: "64vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            background: "linear-gradient(180deg, #FBF8F5 0%, #F2EEE9 100%)",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 440,
              borderRadius: 24,
              border: "1px solid rgba(92, 46, 66, 0.14)",
              background: "#FFFFFF",
              padding: "32px 28px",
              textAlign: "center",
              boxShadow: "0 16px 40px rgba(61, 31, 45, 0.06)",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                margin: "0 auto 16px",
                borderRadius: 16,
                background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
                border: "1px solid rgba(92, 46, 66, 0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#5C2E42",
              }}
            >
              <Sparkles size={22} strokeWidth={1.8} />
            </div>
            <div
              style={{
                fontSize: "1rem",
                fontWeight: 700,
                color: "#3D1F2D",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Loader2 size={16} className="animate-spin" style={{ color: "#5C2E42" }} />
              <span>در حال بارگذاری استودیو CMS...</span>
            </div>
            <div style={{ fontSize: "0.82rem", color: "#705649", marginTop: 8, lineHeight: 1.6 }}>
              آماده‌سازی بلوک‌های محتوا، مجله علمی و تنظیمات سئو
            </div>
          </div>
        </div>
      }
    >
      <CmsStudioWorkspace />
    </Suspense>
  );
}
