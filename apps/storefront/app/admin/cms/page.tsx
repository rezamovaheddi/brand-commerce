import { Suspense } from "react";
import CmsStudioWorkspace from "../../../components/admin/CmsStudioWorkspace";

export const metadata = {
  title: "استودیو یکپارچه تولید محتوا و سئو (CMS) | درمالایت",
  description: "مدیریت صفحات بلوک‌ساز، مجله علمی، سئوی فارسی، تم DTCG، منوها و ادعاهای کلینیکی متصل به دیتابیس.",
};

export default function AdminCmsPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>در حال بارگذاری استودیو CMS...</div>}>
      <CmsStudioWorkspace />
    </Suspense>
  );
}
