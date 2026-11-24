# حاکمیت Design Tokens — v2.2

## Source hierarchy
1. Mood Board و Brand Identity تاییدشده.
2. `tokens/brand.tokens.json` به‌عنوان structured token candidate.
3. `design-tokens.css` به‌عنوان runtime CSS فعلی تا زمان export parity.
4. Figma Variables/Library با mapping و owner تاییدشده.

## Rules
- Feature code نباید hex یا spacing خام را تکرار کند؛ از semantic token استفاده شود.
- primitive tokens مواد خام‌اند؛ UI باید semantic/component tokens را مصرف کند.
- هر alias باید resolve شود؛ alias cycle و unresolved alias ممنوع.
- color tokenهای DTCG باید color object معتبر با colorSpace/components داشته باشند؛ dimension واحد px/rem دارد.
- Dark theme overrideها نباید contrast action، focus و status را خراب کنند.
- Token rename/remove breaking change محسوب می‌شود؛ deprecation و migration map لازم است.
- token export به CSS/TS باید deterministic باشد و drift check در CI اجرا شود.
- Figma و code نباید دو source of truth مستقل داشته باشند؛ mapping و review owner ثبت شوند.

## Current status
DTCG 2025.10 JSON source در بسته ایجاد شده و validator داخلی روی types/aliasهای استفاده‌شده اجرا می‌شود. CSS هنوز به‌صورت runtime artifact نگهداری می‌شود؛ export parity و Figma sync نیازمند PoC و sign-off است.
