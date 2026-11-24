# Design Engineering Workflow — Figma → Tokens → Code → QA

## Source of truth
- Brand direction: approved Mood Board and brand identity document.
- Token source candidate: DTCG 2025.10 JSON.
- Design assets/components: approved Figma library.
- Implemented components: code repository + Storybook stories.
- Mapping: Figma Code Connect where supported; manual mapping document otherwise.

## Flow
1. UX/IA approved → Figma foundations and semantic variables.
2. Define token primitive, semantic and component layers; no direct hex values in feature code.
3. Validate DTCG schema and alias graph; export CSS/TypeScript from tokens.
4. Connect a small set of canonical components in Figma Code Connect.
5. Build Storybook stories for variants, state matrix, RTL/LTR, responsive and error states.
6. Add interaction tests and axe checks to stories or Playwright routes.
7. Capture screenshots at approved viewport, theme, locale and user role.
8. Review visual diff with Design Owner; update baseline only after approval.
9. Handoff includes route, component, state, interaction, data contract, analytics event, loading/error/empty/permission state and acceptance evidence.

## Figma MCP controls
- Use remote endpoint only through a supported MCP client and authenticated account.
- Start read-only. Write to canvas requires explicit task approval and appropriate Figma seat/file rights.
- Do not send customer PII, credentials or production datasets to design context.
- Figma MCP is an assistant; it does not replace human design review or actual browser implementation tests.

## Accessibility
- axe-core is automated assistance, not a conformance certificate.
- Manual tests: keyboard-only, focus order, dialog focus trap, zoom/reflow, screen reader, RTL reading order and touch target.
- Do not hide a real issue with screenshot masks or aria-label patches without verifying semantics.
