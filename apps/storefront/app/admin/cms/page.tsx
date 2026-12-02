import { Suspense } from "react";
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
              در حال بارگذاری استودیو CMS...
            </div>
            <div style={{ fontSize: "0.8rem", color: "#705649", marginTop: 6 }}>
              لطفاً چند لحظه صبر کنید
            </div>
          </div>
        </div>
      }
    >
      <CmsStudioWorkspace />
    </Suspense>
  );
}
