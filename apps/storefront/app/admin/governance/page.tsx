import { Suspense } from "react";
import CmsStudioWorkspace from "../../../components/admin/CmsStudioWorkspace";

export const metadata = {
  title: "حاکمیت محتوا و کنترل علمی (CMS) | درمالایت",
  description: "پنل حاکمیت ادعاهای بالینی، سری ساخت، مقالات مجله علمی و صفحه‌ساز متصل به پایگاه داده.",
};

export default function AdminGovernancePage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>در حال بارگذاری پنل حاکمیت...</div>}>
      <CmsStudioWorkspace />
    </Suspense>
  );
}
