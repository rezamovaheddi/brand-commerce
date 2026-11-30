# TOKEN_PARITY_MATRIX — brand-commerce (DERMALIGHT)
Audit date: 2026-11-29 · Auditor: ZCode canon-unification round (user-approved 2.0 artifacts) · Method: static read + scripted migration + WCAG verification.

## Canon decision (2026-11-29)
Two user-approved Dermalight 2.0 artifacts were reconciled into ONE canon:
1. **"Dermalight Design System 2.0" (mobile-first UI/UX doc) = token canon** — warm ink (#1F1A1C, consistent with the warm clinical brand), systematic radius scale (12/16/24), complete champagne family.
2. **"Phase 2 screens" artifact = content/UX spec** reconciled onto (1): gold #B58E4C → champagne #C9A875, hover #452033 → deep #3D1F2D, danger #A43B3B → terracotta #9E3B3B, gold-tint #FBF6EC adopted as warning-bg (its text-on-tint pairing passes AA where #F7F2E8 fails at 4.42:1).
This replaces the rose-gold era (#7A4B60 action / #F7F0E9 canvas / navy+gold families) across runtime, DTCG, generated layer, contracts and the storefront source. Legacy `--dv-*` var NAMES were preserved (navy/gold/rose families now alias canon values) so no consumer breaks.

## Sources compared
1. DTCG source of truth: `tokens/brand.tokens.json` (106 tokens, DTCG 2025.10 — validation PASSED) — byte-identical duplicate at `apps/storefront/styles/brand.tokens.json` (cmp verified).
2. Runtime layer: `apps/storefront/styles/tokens.css` (`--dv-*`, rewritten to canon).
3. Generated layer: `styles/generated-tokens.css` (`--dtcg-*`) + `packages/contracts/src/tokens.ts` — regenerated via `export-dtcg-tokens.mjs`; tsc clean.
4. Deprecated orphan layer: `styles/design-tokens-v2.css` — values aligned to canon, header marks it deprecated (not imported anywhere).
5. Untouched read-only prototypes: `public/css/*` blueprint, `styles/heritage-v5.css`, `styles/v6-shell-home.css`, `styles/home-upgrade.css` (not imported).
6. Pure-art scopes intentionally left on their own micro-palettes: `ProductMediaIllustration.tsx`, `ThreeBookCanvas.tsx` (packaging/book canvas art), `ClinicalFilmSection.tsx` poster (#1D1712).

## Color matrix (DTCG ↔ runtime, canon values)
| Concept | DTCG | runtime `--dv-*` | Status |
|---|---|---|---|
| canvas | #F9F7F4 | same | MATCH |
| surface (linen) | #F2EEE9 | same | MATCH |
| paper | #FFFFFF | same | MATCH |
| white | #FFFFFF | same | MATCH |
| ink (primary) | #1F1A1C | `--dv-ink` #1F1A1C | MATCH (17.17:1 AAA on paper — DRIFT-by-design from round-007 resolved: DTCG now carries the runtime espresso) |
| textMuted | #705649 | `--dv-muted` #705649 | MATCH — kept darker than canon faint #8C8085 (3.5:1 AA fail on canvas); 6.30:1 AA |
| action (+hover) | #5C2E42 / #3D1F2D | `--dv-action/hover` same | MATCH |
| success | #2B5E4B (sage) | same + `--dv-success-bg` #EBF3EF | MATCH (bg runtime-only) |
| warning | #8A6B3F | same + `--dv-warning-bg` #FBF6EC | MATCH (bg runtime-only) |
| danger | #9E3B3B (terracotta) | same + `--dv-danger-bg` #FCEEEE | MATCH (bg runtime-only) |
| info | #8A566C (plum-muted) | runtime-only alias | MATCH |
| rose family (5 names) | champagne/whisper values | `--dv-dusty-rose/-rose-mid/-blush/-rose-mist/-taupe` aliases | MATCH (legacy names, canon values) |
| sand | #E8E2DC | `--dv-sand` alias | MATCH |
| borderBase | #E8E2DC | `--dv-line` rgba(31,26,28,0.14) | DRIFT — kept alpha-composite pattern |
| neutral greys (charcoal/grey/silver/mistGrey) | #594F53/#8C8085/#E8E2DC/#F2EEE9 | runtime-only `--dv-ink-faint` #8C8085 | MATCH |
| dark set (11) | canon-consistent remap (dark ink = #F9F7F4 etc.) | not activated (no `[data-theme]` by design) | MATCH (inactive) |

## Runtime-only families (documented; absent from DTCG by name)
- Plum hierarchy: `--dv-plum` #5C2E42, `--dv-plum-deep` #3D1F2D, `--dv-plum-muted` #8A566C, `--dv-plum-border` #E5D5DC, `--dv-plum-tint` #F6EFF2
- Sage: `--dv-sage` #2B5E4B, `--dv-sage-bg` #EBF3EF, `--dv-sage-border` #CFE3D9
- Champagne: `--dv-champagne-text` #8A6B3F, `--dv-champagne-deep` #7A5C33 (AA companion for text on champagne tints), `--dv-champagne` #C9A875, `--dv-champagne-bg` #F7F2E8, `--dv-champagne-border` #E8DCC8
- Surfaces: `--dv-linen` #F2EEE9, `--dv-whisper` #F6EFF2, `--dv-hairline` #E8E2DC
- Legacy alias vars kept for consumers: navy→plum (`--dv-navy` #3D1F2D, `--dv-navy-2` #5C2E42), gold→champagne (`--dv-gold*`), rose→champagne/whisper
- Behavior rules (this file only): letter-spacing 0 for Persian joining; prefers-reduced-motion kill-switch; `--dv-radius-xl` 34px; `--dv-muted` #705649; `--dv-ease` cubic-bezier(0.22,1,0.36,1) (canon curve).

## Radii
DTCG `radius.sm/md/lg` = 12/16/24px = runtime (`--dv-radius-sm/md/card/lg/panel`); `xl` 34px runtime-only. Pill unchanged.

## Migration evidence (2026-11-29)
- DTCG: 26 colors remapped + 3 radii via `styles/update-dtcg-canon.mjs` (kept as migration evidence), both copies byte-identical.
- Primary sweep: **1,770 literal replacements** — app pages 686 (20 files), components root 444 (26 files incl. THREE.js numeric literals 0x172343→0x3D1F2D etc.), component subdirs 262 (9 files), active CSS layers 378 (7 files incl. deprecated design-tokens-v2 alignment).
- Second-pass sweep: rgb()-triplet forms of old hexes + Tailwind semantic tints + ~120 one-off old-era cream/gold/brown shades collapsed to canon (see migration agent report for counts).

## Verification (2026-11-29)
- `validate_dtcg_tokens.py` → 106 tokens PASSED.
- `contrast-check.mjs` → **24/24 AA/AAA PASSED** (rewritten to canon pairs; includes inverse CTA pairs and champagne AA companions).
- `tsc --noEmit` on packages/contracts → clean after tokens.ts regeneration.
- Storefront tsc/lint/next build → see final report of the canon-unification round (run after sweep completion).
- Open recommendation unchanged: activate the DTCG dark set with a `[data-theme]` mapping when dark mode becomes a product requirement.
