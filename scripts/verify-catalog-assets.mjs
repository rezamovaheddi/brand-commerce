#!/usr/bin/env node
/**
 * verify-catalog-assets.mjs — regression lock (Gym round-001, R1-D1).
 *
 * Bug it locks out: seed.ts / storefront code referenced /images/v6/product-*.png
 * while public/images/v6/ never existed → every catalog card rendered a broken
 * image (raw 404 → next/image optimizer 400).
 *
 * What it does: scans source files that can declare image URLs (prisma seed,
 * storefront app/components/lib) for /images/... references and asserts each
 * referenced file exists under apps/storefront/public. Exit 1 on any miss.
 *
 * Run: node scripts/verify-catalog-assets.mjs
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const publicDir = join(root, "apps", "storefront", "public");

const scanTargets = [
  "packages/database/prisma/seed.ts",
  "apps/storefront/app",
  "apps/storefront/components",
  "apps/storefront/lib",
];

const IMG_RE = /\/images\/[A-Za-z0-9/._-]+\.(?:png|jpe?g|webp|svg|gif|avif)/g;

const files = [];
function walk(p) {
  let entries;
  try {
    entries = readdirSync(p);
  } catch {
    return;
  }
  for (const e of entries) {
    const full = join(p, e);
    let isDir = false;
    try {
      isDir = statSync(full).isDirectory();
    } catch {
      continue;
    }
    if (isDir) walk(full);
    else if (/\.(ts|tsx|mjs|js|css|json)$/.test(e)) files.push(full);
  }
}

for (const t of scanTargets) walk(join(root, t));

const refs = new Map(); // ref -> [files]
for (const f of files) {
  let src;
  try {
    src = readFileSync(f, "utf8");
  } catch {
    continue;
  }
  for (const m of src.matchAll(IMG_RE)) {
    const ref = m[0];
    if (!refs.has(ref)) refs.set(ref, []);
    refs.get(ref).push(f.replace(root + "\\", "").replace(root, ""));
  }
}

const missing = [];
for (const [ref, where] of [...refs].sort()) {
  const diskPath = join(publicDir, ref.replace(/^\//, "").split("?")[0]);
  if (!existsSync(diskPath)) missing.push({ ref, declaredIn: where.slice(0, 3) });
}

if (missing.length) {
  console.error(`[verify-catalog-assets] MISSING ${missing.length} image asset(s):`);
  for (const m of missing) console.error(`  - ${m.ref}   (declared in: ${m.declaredIn.join(", ")})`);
  process.exit(1);
}
console.log(`[verify-catalog-assets] OK — ${refs.size} distinct /images/* references, all present under apps/storefront/public.`);
