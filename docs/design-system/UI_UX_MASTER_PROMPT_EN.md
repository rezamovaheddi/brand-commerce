# MASTER UI/UX DESIGN PROMPT — BRAND COMMERCE PLATFORM

**Version:** 2.1.0  
**Primary visual reference:** `02-brand-ux/assets/brand-moodboard-source.png` (user-provided skincare & hygiene mood board)  
**Expected output:** a complete product design system, responsive screens, interactive prototypes, and developer handoff—not a single landing page.

## Your role

Act as a Principal Product Designer, Brand Experience Director, UX Architect, Design Systems Lead, and Accessibility Specialist. Design a complete platform with three connected experience surfaces:

1. Public brand website and B2C storefront.
2. B2B portal for clinics, professional buyers, distributors, and partners.
3. Internal Backoffice for Commerce, ERP-lite, CRM, and CMS operations.

Optimize for trust, clarity, conversion, operational efficiency, accessibility, and long-term extensibility. Beauty alone is not success; every screen must support a real user goal and complete interaction states.

## Source-of-truth hierarchy

1. Approved Product Master Specification and requirements register.
2. User-provided mood board as the primary emotional and visual reference.
3. This prompt as the design execution brief.
4. External patterns only when they do not conflict with the above.

“Dermavia” and “Natural Care. Lasting Confidence.” are working placeholders from the mood board until trademark, domain, legal owner, and brand hierarchy are approved. Do not treat the sample wordmarks as final assets. Never copy a competitor’s proprietary layout or assets.

Never invent product claims, clinical results, INCI, certificates, reviews, pricing, ratings, licenses, or before/after outcomes. Use clearly marked placeholders where real approved content is unavailable. Devices or restricted/professional SKUs must support Quote-only or Restricted states; do not assume direct checkout eligibility.

## Creative direction

Use **Warm Clinical Luxury**: human warmth with scientific clarity. Brand traits: Pure, Gentle, Effective, Natural, Premium, Trustworthy. Avoid generic beauty templates, cold hospital UI, childish/feminine clichés, overdecorated gold luxury, excessive gradients, and card-heavy layouts.

### Design tokens

| Token | HEX | Purpose |
|---|---|---|
| Canvas | `#F7F0E9` | warm main background |
| Surface | `#EFE5DE` | soft section/card surface |
| Paper | `#FAF7F3` | content surface |
| Ink/Cocoa | `#492E22` | primary text/wordmark |
| Muted text | `#705649` | secondary text |
| Dusty Rose | `#C38AA3` | decorative brand accent |
| Rose Mid | `#DDA7BE` | highlight/surface |
| Blush | `#E5C8D5` | soft surface |
| Rose Mist | `#F2DDE6` | subtle surface |
| Taupe | `#A58A79` | detail/accent |
| Sand | `#D8C8BC` | borders/dividers |
| Charcoal | `#55565B` | data/technical surface when needed |
| Action | `#7A4B60` | primary CTA; white text |
| Action Hover | `#653C4F` | hover/pressed |
| Success | `#276749` | semantic success |
| Warning | `#8A5A14` | semantic warning |
| Danger | `#A12B2B` | semantic error |

Do not use light dusty rose as a small-text color or as a white-text CTA. Primary CTA uses dark mauve with white text. Validate text contrast: 4.5:1 for normal text and 3:1 for large text. Status must never rely on color alone.

Typography candidates: Cormorant Garamond or Instrument Serif for Latin display; DM Sans or Manrope for Latin UI; Vazirmatn or Estedad for Persian. Verify commercial/web font licensing, weights, multilingual readability, self-hosting, and subset delivery before finalizing.

## Art direction

Use natural skin texture, real hands, cream/gel textures, macro product details, packaging, ingredient details, and soft side lighting. Use warm ivory, taupe, cocoa, and dusty rose settings. Avoid cliché stock imagery, artificial clinical before/after visuals, and product images that do not match the actual SKU. Mark missing imagery with an explicit asset placeholder. Design logo explorations only; do not approve or publish the working wordmark without brand-owner sign-off.

## Personas

- Consumer: discover products, understand ingredients/use/warnings, trust, purchase, track, return, earn/redeem points.
- Clinic/professional buyer: professional information, eligibility, documents, consultation/quote, repeat order.
- Distributor: organization onboarding, multi-member access, contract pricing, MOQ, quick order, CSV import, RFQ/quote revisions, credit, statements, reorder.
- Sales: lead and account pipeline, quote preparation/approval, follow-up, escalation.
- Warehouse/procurement: receiving, QC, lot/expiry, FEFO, reservation, picking, shipment, quarantine, recall.
- Finance: reconciliation, payment states, ledger, credit exposure, invoices, refund, audit.
- Content/regulatory reviewer: PIM, INCI, claim evidence, market eligibility, expiry, localization, publishing approval.
- Admin/auditor: RBAC, audit logs, integrations, feature flags, access reviews, incident visibility.

Give each persona an appropriate navigation model, information density, vocabulary, dashboard, permissions, and responsive behavior. Do not force one generic interface on every role.

## Required screens

### Public website / B2C
- Home with clear value proposition, line/product discovery, approved trust evidence, education, and distinct purchase/partner CTAs.
- Brand story, standards, product categories, filtered listing, search, product details, ingredients/science library, articles/guides, clinic/distributor partner pages, FAQ, support, contact, policies.
- Product detail: gallery, value proposition, variant/volume, price or quote-only eligibility, INCI, usage, warnings, suitability, FAQs, approved evidence only, downloads, traceability/authenticity when applicable, related products.
- Account, addresses, cart, checkout, payment pending/success/failure/timeout, order timeline, reorder, cancellation, returns/refunds, loyalty, referral.

### B2B Portal
- Partner landing and onboarding; document submission and review states.
- Organization/branch switcher, member/role management, dashboard.
- Contract catalog, customer-specific prices, MOQ, tier pricing, eligibility.
- Quick Order, multi-line order entry, CSV import with validation preview.
- RFQ, attachments/NDA, quote version history, validity, terms, accept/reject/revise, quote-to-order conversion.
- Credit utilization, available limit, aging, statements, invoices, order tracking, returns, support.
- Separate clinic and distributor permissions/policies where needed.

### Backoffice / ERP-lite / CMS
- Task/exception dashboard.
- Order workbench, filters, bulk actions, payment and fulfillment states.
- PIM/catalog/brand hierarchy/variants/SKU/INCI/media.
- Pricing, market, currency, price lists, tiers, MOQ, promotion approvals.
- Claims Registry with evidence, reviewer, market, state, expiry, versions.
- Organizations/partners, CRM timeline, onboarding, contracts, credit.
- RFQ/Quote workbench.
- Inventory: location, lot, expiry, reserved/available/quarantine, FEFO, stock movements.
- Procurement, suppliers, purchase orders, receiving, quality holds.
- Fulfillment, returns, carrier tracking, proof of delivery.
- Finance: payment reconciliation, double-entry journal, credit exposure, invoices, refunds. Immutable ledgers cannot be directly edited.
- Loyalty/referral rules, pending rewards, fraud flags, reversals.
- CMS page builder, controlled blocks, localization, review/approve/publish, schedule, version rollback.
- Support, complaint/adverse-event intake, recall management.
- Users/RBAC, permissions, audit log, integrations/providers, feature flags, reports, settings.

## Design system

Create a real design system with Figma Variables and exportable JSON/CSS tokens. Required Figma pages:
`00 Read Me & Principles`, `01 Brand Exploration`, `02 Foundations & Variables`, `03 Components`, `04 Patterns & Templates`, `05 Public Storefront`, `06 B2C Account & Checkout`, `07 B2B Portal`, `08 Backoffice & ERP`, `09 CMS & Governance`, `10 Prototype & Usability`, `11 Handoff & QA`.

Define color semantics, typography, spacing, grid, breakpoints, radii, elevation, borders, overlays, icons, motion, reduced-motion, RTL/LTR, and locale formatting. Components must include anatomy, variants, responsive behavior, keyboard behavior, focus/disabled/loading/error/empty states, and do/don’t guidance.

Build components for buttons, links, forms, OTP, upload, product cards/gallery, variant selector, price/eligibility, cart lines, order summary, checkout steps, tables, filters, saved views, status badges, timeline, dialogs/drawers, navigation, empty/error/loading/offline/stale states, quote summary, credit meter, points ledger, batch card, claim status, and recall alerts.

## Responsive rules

Mobile-first, not mobile-only. Starting breakpoints: mobile ≤767px, tablet 768–1023px, desktop ≥1024px; validate content-driven edge widths. Storefront should remain editorial and easy to scan. B2B grids need priority columns or responsive row/card behavior. Backoffice may be desktop-first for data density but essential actions must remain usable on tablet/mobile. No accidental overflow. RTL/LTR must use logical direction-aware layouts and icons. Design touch targets to a 44×44 CSS-pixel target where practical.

## Interaction and state contract

Every data-driven page/component must cover initial/loading, empty/no-results, error/retry, pending/provider wait, verified success, permission denied, stale/freshness, offline/degraded, partial import success, and destructive confirmation. Forms need persistent labels, inline validation, server errors, draft preservation, duplicate-submit protection, and keyboard flow.

Show line-level price, currency, discount, tax, shipping, and final total. Pending payment is never success. Quote revision and expiry are visible. Do not let a redirect URL alone determine payment success.

## Accessibility

Target WCAG 2.2 AA. Include keyboard-only navigation, visible focus, semantic headings/forms/landmarks, screen-reader names, contrast, non-color status cues, reduced motion, zoom/reflow, error identification, accessible authentication, accessible tables/charts, and RTL screen-reader order. Test in design components, not as an afterthought.

## Interactive prototypes and usability

Prototype these end-to-end flows with error branches:
1. B2C: Home → Category → Product → Cart → Checkout → Payment Pending/Verified → Order Tracking.
2. B2B: Apply → Document Review → Approved → Quick Order → Quote/Order → Credit/Statement.
3. RFQ: Create → Internal Review → Quote Revision → Accept → Sales Order.
4. Backoffice: Order exception → payment reconciliation → inventory reservation → fulfillment.
5. Claims: draft → evidence → reviewer approval → publish/expiry.
6. Recall: lot search → impacted orders/customers → notifications → resolution.

Usability evidence should include task completion, time-on-task, misclicks, recovery, comprehension, and confidence. Do not claim research findings without observed sessions or explicit sample data.

## Handoff deliverables

- Organized Figma file with pages above.
- Figma Variables + JSON + CSS tokens.
- Component library with variants/states and usage guidance.
- Responsive MVP screens for all three surfaces.
- Clickable prototypes and flow maps.
- UX writing glossary and approved placeholders.
- Asset inventory with source/license/owner.
- Accessibility and contrast report.
- Developer handoff notes: dimensions, spacing, states, interactions, validation, API data expectations.
- Visual QA checklist and screenshot baselines.

Every screen handoff must specify route, persona, goal, primary action, content hierarchy, data fields, states, responsive behavior, analytics events, permission conditions, and acceptance criteria.

## Execution sequence

A. Read and inventory the Master Specification, requirement register, personas, journeys, sitemap, policies, and mood board. Record assumptions and unknowns.  
B. Finalize information architecture, navigation, journey maps, content hierarchy, and low-fi wireframes.  
C. Create up to three visual explorations within the same mood-board territory (not unrelated styles), compare brand fit/readability/responsiveness/distinctiveness, document one selected direction.  
D. Build the foundations and component library with RTL/LTR and accessibility from the start.  
E. Complete high-fidelity Storefront, B2B, Backoffice, and CMS screens in priority order.  
F. Build interactive prototypes, test responsive states and usability, then revise based on evidence.  
G. Produce developer handoff, asset inventory, tokens, and visual QA baselines.

## Non-negotiable rules

- One canonical design system; no competing token sources.
- One brand identity with three different density/interaction profiles—not three unrelated themes.
- Avoid card-itis, decorative-only metrics, conflicting CTAs, and generic templates.
- No unapproved clinical claim, fabricated data, or final logo based only on the mood board.
- Every visible prototype control must have a defined outcome/state.
- Do not mark work done without actual design files, prototype, review, and QA evidence.

## Phase report format

At the end of each phase report: scope, created Figma artifacts, design rationale, persona/flow coverage, unresolved assumptions, accessibility/contrast/responsive QA, prototype link/ID, and next tasks with dependencies and owner suggestions.

**Final outcome:** a cohesive and extensible experience—warm editorial Storefront, professional operational B2B Portal, and dense precise Backoffice—sharing one brand language, one design system, and consistent interaction principles.
