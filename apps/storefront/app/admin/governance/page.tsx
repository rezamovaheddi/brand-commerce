import { Suspense } from "react";
import CmsStudioWorkspace from "../../../components/admin/CmsStudioWorkspace";

export const metadata = {
  title: "حاکمیت محتوا و کنترل علمی (CMS) | درمالایت",
  description: "پنل حاکمیت ادعاهای بالینی، سری ساخت، مقالات مجله علمی و صفحه‌ساز متصل به پایگاه داده.",
};

export default function AdminGovernancePage() {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          style={{
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 420,
              borderRadius: 20,
              border: "1px solid rgba(201, 168, 117, 0.35)",
              background: "#FFFFFF",
              padding: "28px 24px",
              textAlign: "center",
              boxShadow: "0 10px 30px rgba(61, 31, 45, 0.06)",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                margin: "0 auto 14px",
                borderRadius: 12,
                background: "linear-gradient(135deg, #FBF6EC, #F3E8D2)",
                border: "1px solid rgba(201, 168, 117, 0.45)",
              }}
            />
            <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#3D1F2D" }}>
              در حال بارگذاری پنل حاکمیت...
            </div>
            <div style={{ fontSize: "0.8rem", color: "#705649", marginTop: 6 }}>
              آماده‌سازی ابزارهای کنترل علمی و محتوا
            </div>
          </div>
        </div>
      }
    >
      <CmsStudioWorkspace />
    </Suspense>
  );
}
