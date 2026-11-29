/**
 * Deterministic 100-Point Persian SEO Analyzer & Internal Auto-Linker
 * Ported cleanly from itrip-platform (seo-score.ts + InternalLinkEngine.ts).
 */

export function normalizePersian(text: string): string {
  return (text || '')
    .replace(/\u064A/g, '\u06CC') // Arabic Yeh -> Persian Yeh
    .replace(/\u0643/g, '\u06A9') // Arabic Kaf -> Persian Kaf
    .replace(/\u200C/g, ' ') // ZWNJ -> space for word matching
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export interface SeoAuditInput {
  title: string;
  excerpt?: string;
  body: string;
  slug: string;
  focusKeyword?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface SeoCheckItem {
  key: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  tipFa: string;
}

export interface SeoAuditResult {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D';
  wordCount: number;
  keywordCount: number;
  keywordDensityPct: number;
  checks: SeoCheckItem[];
}

export function calculatePersianSeoScore(input: SeoAuditInput): SeoAuditResult {
  const checks: SeoCheckItem[] = [];
  const normBody = normalizePersian(input.body);
  const words = normBody.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const kw = normalizePersian(input.focusKeyword || '');
  const metaTitle = normalizePersian(input.metaTitle || input.title);
  const metaDesc = normalizePersian(input.metaDescription || input.excerpt || '');
  const normSlug = normalizePersian(input.slug).replace(/-/g, ' ');

  let keywordCount = 0;
  if (kw) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = normBody.match(new RegExp(escaped, 'g'));
    keywordCount = matches ? matches.length : 0;
  }
  const keywordDensityPct = wordCount > 0 ? Number(((keywordCount / wordCount) * 100).toFixed(2)) : 0;

  // 1. Focus keyword in Title (20 pts)
  const kwInTitle = Boolean(kw && metaTitle.includes(kw));
  checks.push({
    key: 'kw_title',
    passed: kwInTitle,
    points: kwInTitle ? 20 : 0,
    maxPoints: 20,
    tipFa: kwInTitle ? 'کلمه کلیدی کانونی در عنوان سئو وجود دارد.' : 'کلمه کلیدی کانونی را در عنوان اصلی یا عنوان سئو قرار دهید.',
  });

  // 2. Focus keyword in Meta Description (15 pts)
  const kwInDesc = Boolean(kw && metaDesc.includes(kw));
  checks.push({
    key: 'kw_desc',
    passed: kwInDesc,
    points: kwInDesc ? 15 : 0,
    maxPoints: 15,
    tipFa: kwInDesc ? 'توضیحات متا شامل کلمه کلیدی است.' : 'در چکیده/توضیحات متا از کلمه کلیدی استفاده کنید.',
  });

  // 3. Slug / URL optimization (10 pts)
  const hasGoodSlug = input.slug.length >= 4 && (!kw || normSlug.length > 3);
  checks.push({
    key: 'slug_ok',
    passed: hasGoodSlug,
    points: hasGoodSlug ? 10 : 0,
    maxPoints: 10,
    tipFa: hasGoodSlug ? 'نامک (Slug) کوتاه و خوانا تنظیم شده است.' : 'نامک صفحه را کوتاه و استاندارد بنویسید.',
  });

  // 4. Content Length >= 150 words (20 pts) or >= 60 words (10 pts)
  const lenPts = wordCount >= 150 ? 20 : wordCount >= 60 ? 12 : 4;
  checks.push({
    key: 'word_count',
    passed: wordCount >= 120,
    points: lenPts,
    maxPoints: 20,
    tipFa:
      wordCount >= 150
        ? `حجم متن مناسب و تخصصی است (${wordCount} کلمه).`
        : `حجم متن فعلاً ${wordCount} کلمه است؛ برای رتبه‌گیری بهتر بالای ۱۵۰ کلمه بنویسید.`,
  });

  // 5. Subheadings (H2/H3 in markdown) (15 pts)
  const hasHeadings = /^##\s+/m.test(input.body);
  checks.push({
    key: 'headings',
    passed: hasHeadings,
    points: hasHeadings ? 15 : 0,
    maxPoints: 15,
    tipFa: hasHeadings ? 'ساختار تیترهای فرعی (##) رعایت شده است.' : 'از تیترهای فرعی (## عنوان) برای خوانایی و سئو استفاده کنید.',
  });

  // 6. Keyword Density 0.5% - 3.5% (10 pts)
  const densityOk = !kw ? false : keywordDensityPct >= 0.4 && keywordDensityPct <= 4.0;
  checks.push({
    key: 'kw_density',
    passed: densityOk,
    points: densityOk ? 10 : keywordCount > 0 ? 5 : 0,
    maxPoints: 10,
    tipFa: densityOk
      ? `چگالی کلمه کلیدی متعادل است (${keywordDensityPct}%).`
      : 'تکرار کلمه کلیدی کانونی را در متن در بازه طبیعی ۰.۵٪ تا ۳.۵٪ نگه دارید.',
  });

  // 7. Internal links or SKU product link presence (10 pts)
  const hasInternalLink = /\[[^\]]+\]\(\/[^)]+\)/.test(input.body);
  checks.push({
    key: 'internal_links',
    passed: hasInternalLink,
    points: hasInternalLink ? 10 : 0,
    maxPoints: 10,
    tipFa: hasInternalLink
      ? 'لینک‌سازی داخلی به صفحات محصولات/مقالات انجام شده است.'
      : 'از ابزار «لینک‌سازی خودکار فارسی» برای اتصال متن به محصولات مرتبط استفاده کنید.',
  });

  const score = Math.min(100, checks.reduce((sum, item) => sum + item.points, 0));
  const grade = score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 50 ? 'C' : 'D';
  return { score, grade, wordCount, keywordCount, keywordDensityPct, checks };
}

export interface AutoLinkTarget {
  phrase: string;
  href: string;
}

export function applyPersianAutoLinks(
  bodyMd: string,
  targets: AutoLinkTarget[],
  maxLinks = 4,
): { bodyMd: string; insertedCount: number } {
  let result = bodyMd;
  let insertedCount = 0;

  for (const target of targets) {
    if (insertedCount >= maxLinks) break;
    if (!target.phrase || result.includes(`](${target.href})`)) continue;
    const escaped = target.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const lines = result.split('\n');
    let replacedInTarget = false;
    const nextLines = lines.map((line) => {
      if (replacedInTarget || line.trim().startsWith('#')) return line;
      const re = new RegExp(`(?<!\\[)(${escaped})(?!\\])`);
      if (re.test(line)) {
        replacedInTarget = true;
        insertedCount++;
        return line.replace(re, `[$1](${target.href})`);
      }
      return line;
    });
    result = nextLines.join('\n');
  }

  return { bodyMd: result, insertedCount };
}
