/**
 * One-off canon migration (2026-11-29): rewrite DTCG color/radius values in
 * tokens/brand.tokens.json to the Dermalight 2.0 unified canon (see tokens.css
 * header). Hex-matched so any token carrying an old-era value is remapped;
 * dark-theme primitives and neutral #FFFFFF are left untouched. Components are
 * recomputed from the new hex so the file stays valid DTCG 2025.10.
 * Run:  node apps/storefront/styles/update-dtcg-canon.mjs   (cwd = brand-commerce)
 */
import { readFile, writeFile } from 'node:fs/promises';

const HEX_MAP = {
  '#F7F0E9': '#F9F7F4', // canvas
  '#EFE5DE': '#F2EEE9', // surface -> linen
  '#FAF7F3': '#FFFFFF', // paper -> porcelain
  '#492E22': '#1F1A1C', // ink -> canon espresso
  '#C38AA3': '#C9A875', // brandRose -> champagne
  '#DDA7BE': '#E8DCC8', // roseMid -> champagne-border
  '#E5C8D5': '#F7F2E8', // blush -> champagne-bg
  '#F2DDE6': '#F6EFF2', // roseMist -> whisper
  '#A58A79': '#8C8085', // taupe -> ink-faint
  '#D8C8BC': '#E8E2DC', // sand -> hairline
  '#55565B': '#594F53', // charcoal -> ink-secondary
  '#8D8C91': '#8C8085', // grey -> ink-faint
  '#C2C2C2': '#E8E2DC', // silver -> hairline
  '#E7E7E7': '#F2EEE9', // mistGrey -> linen
  '#E9DCD3': '#E8E2DC', // borderBase -> hairline
  '#7A4B60': '#5C2E42', // action -> plum
  '#653C4F': '#3D1F2D', // actionHover -> plum-deep
  '#276749': '#2B5E4B', // success -> sage
  '#8A5A14': '#8A6B3F', // warning -> champagne-text
  '#A12B2B': '#9E3B3B', // danger -> terracotta
  '#3B6074': '#8A566C', // info -> plum-muted
};

const RADIUS_MAP = { sm: 12, md: 16, lg: 24 }; // xl stays 34 (runtime-only)

// component-level radii normalize onto the canon card/input scale too
function patchComponentRadii(doc) {
  const comp = doc.color?.component;
  if (!comp) return 0;
  let n = 0;
  if (comp.card?.radius?.$value?.value === 26) { comp.card.radius.$value.value = 16; n++; }
  if (comp.input?.radius?.$value?.value === 18) { comp.input.radius.$value.value = 16; n++; }
  return n;
}

function toComponents(hex) {
  const c = hex.replace('#', '');
  return [0, 2, 4].map((i) => Number((parseInt(c.slice(i, i + 2), 16) / 255).toFixed(6)));
}

let colorHits = 0;
let radiusHits = 0;

function walk(node, path) {
  for (const [key, val] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    const nextPath = path ? `${path}.${key}` : key;
    if (val && typeof val === 'object' && '$value' in val) {
      const v = val.$value;
      if (v && typeof v === 'object' && 'hex' in v) {
        const mapped = HEX_MAP[String(v.hex).toUpperCase()];
        if (mapped) {
          v.hex = mapped;
          v.components = toComponents(mapped);
          v.colorSpace = 'srgb';
          colorHits++;
        }
      }
      if (v && typeof v === 'object' && 'value' in v && 'unit' in v && v.unit === 'px') {
        const m = nextPath.match(/radius\.(\w+)$/);
        if (m && RADIUS_MAP[m[1]] !== undefined && v.value !== RADIUS_MAP[m[1]]) {
          v.value = RADIUS_MAP[m[1]];
          radiusHits++;
        }
      }
    } else if (val && typeof val === 'object') {
      walk(val, nextPath);
    }
  }
}

const path = 'tokens/brand.tokens.json';
const doc = JSON.parse(await readFile(path, 'utf8'));
doc.$description = 'Dermalight 2.0 unified clinical-luxury design tokens (2026-11-29 canon: plum/sage/champagne on warm alabaster). Working tokens; brand/legal approval remains required.';
walk(doc, '');
const compRadiusHits = patchComponentRadii(doc);
const jsonOut = JSON.stringify(doc, null, 2) + '\n';
await writeFile(path, jsonOut, 'utf8');
// keep the storefront duplicate byte-identical (parity matrix contract)
await writeFile('apps/storefront/styles/brand.tokens.json', jsonOut, 'utf8');
console.log(`canon migration done: ${colorHits} colors remapped, ${radiusHits} radii + ${compRadiusHits} component radii updated; both DTCG copies written`);
