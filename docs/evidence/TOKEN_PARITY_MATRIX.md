# TOKEN_PARITY_MATRIX — brand-commerce (DERMALIGHT)
Audit date: 2026-11-28 · Auditor: ZCode gym round-007 (weight 6) · Method: static read + live computed-style verification on a dev instance.

## Sources compared
1. DTCG source of truth: `tokens/brand.tokens.json` (106 tokens, DTCG 2025.10 — validation PASSED) — byte-identical duplicate at `apps/storefront/styles/brand.tokens.json` (cmp verified).
2. Runtime layer: `apps/storefront/styles/tokens.css` (`--dv-*`).
3. Generated layer: `styles/generated-tokens.css` (`--dtcg-*`) + `packages/contracts/src/tokens.ts` — **was NOT imported anywhere before this audit**; now imported in `app/layout.tsx` after tokens.css.
4. V6 blueprint: `apps/storefront/public/docs/blueprint/dermavia-v6.tokens.json` + read-only prototype `css/heritage-v5.css`, `css/catalog-pages.css`, `css/v6-shell-home.css`.

## Color matrix (DTCG ↔ runtime)
| Concept | DTCG | runtime `--dv-*` | Status |
|---|---|---|---|
| canvas/surface/paper/white | #F7F0E9 / #EFE5DE / #FAF7F3 / #FFF | same | MATCH |
| ink (primary) | `color.primitives.ink` #492E22 | `--dv-ink` #231A15 + `--dv-ink-cocoa` #492E22 | DRIFT-by-design — runtime uses V6 espresso #231A15 (15.99:1 AAA on paper vs 11.59:1 for DTCG). **Kept #231A15**; DTCG value aliased as ink-cocoa. |
| muted | textMuted #705649 | `--dv-muted` #705649 | MATCH |
| action (+hover) | #7A4B60 / #653C4F | same | MATCH |
| rose family (5) | roseMid/blush/roseMist/taupe/sand | same values | MATCH |
| success/warning/danger | #276749 / #8A5A14 / #A12B2B | same (bg tints runtime-only) | MATCH |
| navy family | absent from DTCG | #172343 / #26365D | runtime-only (documented) |
| gold family (5) | absent from DTCG | #6F4A14 / #C29340 / #E2BE74 / #FFF4CF / #E9CB8A | runtime-only (documented) |
| ink-soft / text-secondary | absent | #584A3E / #55493E | runtime-only (documented) |
| line | borderBase #E9DCD3 (solid) | rgba(70,52,31,0.14) | DRIFT — kept (alpha composites over varied surfaces) |
| info + 11 dark primitives | present in DTCG | none (`generated-tokens.css` ships them as `--dtcg-color-dark-*`) | now loaded at runtime via layout import; needs a `[data-theme]` mapping to activate |

## Non-color alignment fixed this round (tokens.css edits)
- `--dv-radius-sm` 8px → **10px** (DTCG `radius.sm`).
- Added DTCG-named radius aliases: `--dv-radius-md: 18px` (=card), `--dv-radius-lg: 26px` (=panel), `--dv-radius-xl: 34px`.
- Added **spacing scale** `--dv-space-1…12` (4→96px) from DTCG `space.*`.
- Added **typography tokens**: `--dv-font-display/ui/fa` + `--dv-fs-display/h1/h2/h3/body/caption` (DTCG 64/52/38/26/16/13px as clamps).
- Added **motion tokens**: `--dv-ease-standard cubic-bezier(0.2,0,0,1)` + durations 120/180/280ms (legacy `--dv-ease` kept — components depend on it).
- Header comment corrected: Ink #231A15 (runtime/espresso) vs Ink-Cocoa #492E22 (DTCG alias) + explicit "runtime-only" list to survive regeneration.

## V6 prototype notes (read-only source)
- Made it into runtime verbatim: espresso ink, gold trio, glass blurs, radii 18/26/9999, 44px touch.
- Deliberately replaced: cosmic/dark palette → warm navy family; twilight/horizon/hero-text trio; `--gold-deep` #855E1C (no runtime copy — flag for brand tokens PR); prototype easings (runtime uses a third curve).
- Prototype→production value changes: paper #FFFDF8→#FAF7F3, muted #55493E→#705649 (6.31:1 on paper — do NOT "re-align" toward the darker prototype copy without a contrast re-run), danger #8D2E28→#A12B2B, success #24523C→#276749.

## Open recommendations (outside tokens.css scope)
1. Add navy/gold/ink-soft/text-secondary/line families to `tokens/brand.tokens.json` (needs contracts rebuild — contracts/src is under concurrent-harness WIP; coordinate).
2. Activate the dark DTCG set with a `[data-theme="dark"]` mapping (tokens.css has no dark layer by design — verified: dark mode is effectively inactive).
3. `--dv-radius-pill` 9999px vs DTCG 999px — cosmetic, left as-is.
4. Never regenerate tokens.css from DTCG alone: gold/navy families and the behavior rules (`letter-spacing: 0` for Persian joining + reduced-motion kill-switch) live in this file and would be deleted.

## Verification (2026-11-28, dev instance)
- `npm run tokens:validate` → 106 tokens PASSED · `contrast:check` → 17/17 AA/AAA PASSED · tsc + lint clean.
- Live computed styles: `--dtcg-color-primitives-ink` = #492E22 (generated layer loads), `--dv-radius-sm` = 10px, `--dv-space-6` = 24px, `--dv-fs-h1`/`--dv-ease-standard` present.
