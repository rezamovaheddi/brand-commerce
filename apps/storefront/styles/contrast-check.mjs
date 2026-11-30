#!/usr/bin/env node
/**
 * WCAG 2.1 AA / AAA Contrast Verification — Dermalight 2.0 Unified Canon
 * (plum/sage/champagne on warm alabaster). Values mirror styles/tokens.css.
 *   Normal text: 4.5:1 (AA) · 7.0:1 (AAA)
 *   Large text & UI components: 3.0:1 (AA) · 4.5:1 (AAA)
 */

function lum(hex) {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(fg, bg) {
  const [l1, l2] = [lum(fg), lum(bg)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

const tokens = {
  // Runtime --dv-* canon values
  ink: '#1f1a1c',
  inkSecondary: '#594f53',
  muted: '#705649',
  canvas: '#f9f7f4',
  surfaceLinen: '#f2eee9',
  paper: '#ffffff',
  plum: '#5c2e42',
  plumDeep: '#3d1f2d',
  sage: '#2b5e4b',
  sageBg: '#ebf3ef',
  champagneText: '#8a6b3f',
  champagneDeep: '#7a5c33',
  champagneBg: '#f7f2e8',
  warningBg: '#fbf6ec',
  terracotta: '#9e3b3b',
  dangerBg: '#fceeee',
  whisper: '#f6eff2',

  // DTCG mirrors (must stay in lockstep with brand.tokens.json)
  dtcgInk: '#1F1A1C',
  dtcgCanvas: '#F9F7F4',
  dtcgPaper: '#FFFFFF',
  dtcgAction: '#5C2E42',
  dtcgSuccess: '#2B5E4B',
  dtcgDanger: '#9E3B3B',
  dtcgDarkCanvas: '#211B1A',
};

const checks = [
  // Runtime — text on surfaces
  { name: 'Ink on Canvas', fg: 'ink', bg: 'canvas', min: 7.0, target: 'AAA' },
  { name: 'Ink on Paper (card)', fg: 'ink', bg: 'paper', min: 7.0, target: 'AAA' },
  { name: 'Ink on Linen Surface', fg: 'ink', bg: 'surfaceLinen', min: 7.0, target: 'AAA' },
  { name: 'Ink-Secondary on Paper', fg: 'inkSecondary', bg: 'paper', min: 7.0, target: 'AAA' },
  { name: 'Ink-Secondary on Canvas', fg: 'inkSecondary', bg: 'canvas', min: 7.0, target: 'AAA' },
  { name: 'Muted on Canvas', fg: 'muted', bg: 'canvas', min: 4.5, target: 'AA' },

  // Runtime — brand accents
  { name: 'Plum (Action) on Canvas', fg: 'plum', bg: 'canvas', min: 7.0, target: 'AAA' },
  { name: 'Plum on Whisper Tint', fg: 'plum', bg: 'whisper', min: 4.5, target: 'AA' },
  { name: 'Sage on Canvas', fg: 'sage', bg: 'canvas', min: 4.5, target: 'AA' },
  { name: 'Sage on Sage Tint', fg: 'sage', bg: 'sageBg', min: 4.5, target: 'AA' },
  { name: 'Terracotta (Danger) on Canvas', fg: 'terracotta', bg: 'canvas', min: 4.5, target: 'AA' },
  { name: 'Terracotta on Danger Tint', fg: 'terracotta', bg: 'dangerBg', min: 4.5, target: 'AA' },
  { name: 'Champagne Text on Canvas', fg: 'champagneText', bg: 'canvas', min: 4.5, target: 'AA' },
  { name: 'Champagne Deep on Champagne Tint', fg: 'champagneDeep', bg: 'champagneBg', min: 4.5, target: 'AA' },
  { name: 'Champagne Text on Warning Tint', fg: 'champagneText', bg: 'warningBg', min: 4.5, target: 'AA' },

  // Runtime — inverse (button labels)
  { name: 'White on Plum (CTA)', fg: 'paper', bg: 'plum', min: 7.0, target: 'AAA' },
  { name: 'White on Plum-Deep', fg: 'paper', bg: 'plumDeep', min: 7.0, target: 'AAA' },
  { name: 'White on Sage', fg: 'paper', bg: 'sage', min: 7.0, target: 'AAA' },

  // DTCG mirrors (parity with brand.tokens.json)
  { name: 'DTCG Ink on DTCG Canvas', fg: 'dtcgInk', bg: 'dtcgCanvas', min: 7.0, target: 'AAA' },
  { name: 'DTCG Ink on DTCG Paper', fg: 'dtcgInk', bg: 'dtcgPaper', min: 7.0, target: 'AAA' },
  { name: 'DTCG Action on DTCG Canvas', fg: 'dtcgAction', bg: 'dtcgCanvas', min: 7.0, target: 'AAA' },
  { name: 'DTCG Success on DTCG Canvas', fg: 'dtcgSuccess', bg: 'dtcgCanvas', min: 4.5, target: 'AA' },
  { name: 'DTCG Danger on DTCG Canvas', fg: 'dtcgDanger', bg: 'dtcgCanvas', min: 4.5, target: 'AA' },
  { name: 'Canon Canvas Ink on DTCG Dark Canvas', fg: 'dtcgCanvas', bg: 'dtcgDarkCanvas', min: 7.0, target: 'AAA' },
];

console.log('===============================================================');
console.log('  DERMALIGHT 2.0 — UNIFIED CANON — WCAG 2.1 CONTRAST AUDIT     ');
console.log('===============================================================\n');

let failed = 0;
for (const c of checks) {
  const fgColor = tokens[c.fg];
  const bgColor = tokens[c.bg];
  const r = ratio(fgColor, bgColor);
  const pass = r >= c.min;
  const status = pass ? 'PASS' : 'FAIL';
  const tag = `[${status}]`.padEnd(7);
  const line = `${tag} ${c.name.padEnd(38)} ${r.toFixed(2)}:1  (${c.target} min ${c.min}:1)`;
  if (pass) {
    console.log(`\x1b[32m${line}\x1b[0m`);
  } else {
    console.log(`\x1b[31m${line}\x1b[0m`);
    failed++;
  }
}

console.log('\n---------------------------------------------------------------');
if (failed === 0) {
  console.log(`\x1b[32mALL ${checks.length} CONTRAST CHECKS PASSED WCAG 2.1 AA/AAA STANDARDS.\x1b[0m\n`);
  process.exit(0);
} else {
  console.error(`\x1b[31m${failed} CONTRAST CHECKS FAILED.\x1b[0m\n`);
  process.exit(1);
}
