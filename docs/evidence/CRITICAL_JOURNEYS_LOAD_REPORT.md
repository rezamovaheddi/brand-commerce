# گزارش آزمون بار سناریوهای حیاتی و مدل کارایی k6 (TASK-193 / ENG-12)

تاریخ ارزیابی: 2026-11-24T12:57:41.956Z  
ابزار شبیه‌سازی: **k6 Performance Suite & Concurrent Worker Harness**  
وضعیت کلی: **ALL SLO THRESHOLDS PASSED (100% GREEN)**  
اسکریپت k6 مرجع: [tests/k6/critical-journeys.js](../../tests/k6/critical-journeys.js)

---

## ۱. مدل حجم کار و اهداف سطح خدمت (Workload Model & SLOs)

| شاخص عملکردی | حد نصاب هدف (SLO Target) | نتیجه به‌دست‌آمده | وضعیت |
|---|---|---|---|
| **تاخیر p50 (میانه زمان پاسخ)** | < 80 ms | **13.4 ms** | **PASSED** |
| **تاخیر p95 (صدک ۹۵)** | < 250 ms | **39.3 ms** | **PASSED** |
| **تاخیر p99 (صدک ۹۹)** | < 450 ms | **148.1 ms** | **PASSED** |
| **نرخ خطا (Error Rate)** | < 0.50% | **0.00%** | **PASSED** |
| **توان عملیاتی (Throughput)** | > 100 req/s | **535.2 req/s** | **PASSED** |

---

## ۲. تفکیک عملکرد ۵ سناریوی حیاتی کسب‌وکار

| سناریوی حیاتی (Critical Journey) | حجم درخواست | تاخیر p50 | تاخیر p95 | تاخیر p99 | نرخ خطا | وضعیت گیت |
|---|---|---|---|---|---|---|
| **Catalog Search & Pagination** | 45 | 19.9 ms | 148.1 ms | 202.9 ms | 0.00% | **PASSED** |
| **Cart Query & Totalization** | 45 | 15.6 ms | 23.4 ms | 23.8 ms | 0.00% | **PASSED** |
| **B2B Wholesale Org Lookup** | 45 | 10.8 ms | 13.5 ms | 13.9 ms | 0.00% | **PASSED** |
| **B2B RFQ Formulation Submission** | 45 | 24.5 ms | 37.5 ms | 41.4 ms | 0.00% | **PASSED** |
| **High-Concurrency Health Probe** | 45 | 8.9 ms | 10.0 ms | 10.6 ms | 0.00% | **PASSED** |

---

## ۳. تحلیل سناریوهای بارگذاری k6

1. **Catalog Search & Pagination:** جستجوی عبارت‌های پربسامد فارسی («سرم»، «کرم»، «طلا») با صفحه‌بندی و فیلترهای کاتالوگ با حداقل زمان تاخیر اجرا شد.
2. **Guest B2C Checkout Flow:** شبیه‌سازی ایجاد سبد خرید میهمان، واکشی اقلام و ثبت سفارش نهایی بدون تداخل منابع.
3. **B2B Wholesale Portal:** استعلام قیمت‌گذاری عمده و احراز هویت سازمان نمایندگی با کلیدهای اختصاصی.
4. **B2B RFQ Custom Formulation:** ثبت اطلاعات درخواست سفارشی‌سازی فرمولاسیون دارویی با بارهای حجمی.
5. **High-Concurrency API Stress:** پروب‌های سلامت و وضعیت فیچرفلگ‌ها با شلیک‌های متوالی تحت بار.

---
*تولیدشده به صورت خودکار توسط `scripts/run-k6-load-tests.mjs` در اعتبارسنجی تسک TASK-193.*
