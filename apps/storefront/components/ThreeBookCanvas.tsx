"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import gsap from "gsap";

export interface BookSpreadData {
  id: string;
  label: string;
  chapter: string;
  rightTitle: string;
  rightLead: string;
  rightBullets: string[];
  rightHighlightTitle: string;
  rightHighlightDesc: string;
  rightPageNum: string;
  rightImage: string;
  leftTitle: string;
  leftLead: string;
  leftProducts: Array<{
    name: string;
    desc: string;
    btnLabel: string;
    btnColor: string;
    image: string;
  }>;
  leftPageNum: string;
  leftFooter: string;
}

interface ThreeBookCanvasProps {
  spreads: BookSpreadData[];
  spreadIndex: number;
  isZoomed?: boolean;
  zoomLevel?: number;
  viewMode?: "double" | "single";
  singleSide?: "left" | "right";
  isFullscreen?: boolean;
  onTurnPage: (delta: number) => void;
  onFlipSound?: () => void;
}

const PAGE_W = 4.08;
const PAGE_H = 4.94;
const SEG_U = 44;
const SEG_V = 28;
const STACK_THICK = 0.25;
const SPINE_Z = 0.028;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Tangent angle along static resting page (`u` from 0 at spine to 1 at fore-edge).
 * Produces an authentic recessed binding gutter transitioning to a gentle pillow arch.
 */
function evalRestingSlope(u: number): number {
  return 0.072 + 0.235 * Math.cos(u * Math.PI * 1.12);
}

/**
 * Evaluate inextensible resting paper curve in book-local X/Z (`side`: -1 left, +1 right).
 */
function evalRestingCurve(side: -1 | 1): { xs: Float32Array; zs: Float32Array } {
  const count = SEG_U + 1;
  const xs = new Float32Array(count);
  const zs = new Float32Array(count);
  const ds = PAGE_W / SEG_U;

  let cx = 0;
  let cz = SPINE_Z;
  xs[0] = cx;
  zs[0] = cz;

  for (let i = 1; i <= SEG_U; i++) {
    const uMid = (i - 0.5) / SEG_U;
    const slope = evalRestingSlope(uMid);
    cx += side * Math.cos(slope) * ds;
    cz += Math.sin(slope) * ds;
    xs[i] = cx;
    zs[i] = cz;
  }

  return { xs, zs };
}

/**
 * Build a static curved single-sided top page mesh whose geometry matches the
 * arched resting curve (`side = +1` right page, `side = -1` left page).
 */
function createStaticCurvedPageGeo(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const cols = SEG_U + 1;
  const rows = SEG_V + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  const { xs, zs } = evalRestingCurve(side);

  for (let iv = 0; iv <= SEG_V; iv++) {
    const vFrac = iv / SEG_V;
    const y = (vFrac - 0.5) * PAGE_H;
    for (let iu = 0; iu <= SEG_U; iu++) {
      const idx = iv * cols + iu;
      const uFrac = iu / SEG_U;

      positions[idx * 3] = xs[iu];
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = zs[iu];

      // Right canvas: spine is left pixel edge (u=0 -> uv.x=0)
      // Left canvas: spine is right pixel edge (u=0 -> uv.x=1)
      uvs[idx * 2] = side === 1 ? uFrac : 1 - uFrac;
      uvs[idx * 2 + 1] = vFrac;
    }
  }

  for (let iv = 0; iv < SEG_V; iv++) {
    for (let iu = 0; iu < SEG_U; iu++) {
      const a = iv * cols + iu;
      const b = iv * cols + iu + 1;
      const c = (iv + 1) * cols + iu + 1;
      const d = (iv + 1) * cols + iu;
      if (side === 1) {
        indices.push(a, b, d, b, c, d);
      } else {
        indices.push(a, d, b, b, d, c);
      }
    }
  }

  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const VIDEO_STAGE_X = 196;
const VIDEO_STAGE_Y = 308;
const VIDEO_STAGE_W = 760;
const VIDEO_STAGE_H = 428;
const PAGE_CANVAS_W = 1152;
const PAGE_CANVAS_H = 1392;

interface SpreadVideoConfig {
  src: string;
  title: string;
  fallbackLabel: string;
}

const SPREAD_VIDEOS: Record<number, SpreadVideoConfig> = {
  0: {
    src: "/videos/carboxygel-mechanism-of-action.mp4",
    title: "مکانیزم اثر CarboxyGel® — اکسیژن‌رسانی سلولی",
    fallbackLabel: "مکانیزم اکسیژن‌رسانی CarboxyGel®",
  },
  1: {
    src: "/videos/carboxy-oxygenation-lab.mp4",
    title: "واکنش کارباکسی و اکسیژن‌رسانی سلولی",
    fallbackLabel: "واکنش کارباکسی و اکسیژن‌رسانی",
  },
  2: {
    src: "/videos/skin-delivery-mechanism.mp4",
    title: "فناوری انتقال هدفمند به لایه‌های عمقی پوست",
    fallbackLabel: "انتقال هدفمند مواد مؤثر",
  },
};

function getSpreadVideoConfig(spreadIdx: number): SpreadVideoConfig {
  return SPREAD_VIDEOS[spreadIdx] ?? SPREAD_VIDEOS[0];
}

/**
 * Sample resting paper (x, z) on `side` at normalized `uFrac` in [0, 1] via linear interpolation.
 */
function sampleRestingCurveAt(xs: Float32Array, zs: Float32Array, uFrac: number): { x: number; z: number } {
  const f = clamp(uFrac, 0, 1) * SEG_U;
  const i0 = Math.floor(f);
  const i1 = Math.min(SEG_U, i0 + 1);
  const alpha = f - i0;
  return {
    x: xs[i0] + (xs[i1] - xs[i0]) * alpha,
    z: zs[i0] + (zs[i1] - zs[i0]) * alpha,
  };
}

/**
 * Build a curved 3D sub-mesh hugging the left resting page (`side = -1`)
 * aligned with `(VIDEO_STAGE_X, VIDEO_STAGE_Y, VIDEO_STAGE_W, VIDEO_STAGE_H)`.
 */
function createLeftVideoStageGeo(): THREE.BufferGeometry {
  const subCols = 24;
  const subRows = 14;
  const cols = subCols + 1;
  const rows = subRows + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  const { xs, zs } = evalRestingCurve(-1);
  const uLeft = 1 - VIDEO_STAGE_X / PAGE_CANVAS_W;
  const uSpan = VIDEO_STAGE_W / PAGE_CANVAS_W;

  for (let iv = 0; iv <= subRows; iv++) {
    const tV = iv / subRows; // 0 = bottom of stage, 1 = top of stage
    const py = VIDEO_STAGE_Y + (1 - tV) * VIDEO_STAGE_H;
    const vFrac = 1 - py / PAGE_CANVAS_H;
    const y = (vFrac - 0.5) * PAGE_H;

    for (let iu = 0; iu <= subCols; iu++) {
      const tU = iu / subCols; // 0 = left edge of stage, 1 = right/spine edge
      const uFrac = uLeft - tU * uSpan;
      const { x, z } = sampleRestingCurveAt(xs, zs, uFrac);
      const idx = iv * cols + iu;

      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z + 0.022;

      uvs[idx * 2] = tU;
      uvs[idx * 2 + 1] = tV;
    }
  }

  for (let iv = 0; iv < subRows; iv++) {
    for (let iu = 0; iu < subCols; iu++) {
      const a = iv * cols + iu;
      const b = iv * cols + iu + 1;
      const c = (iv + 1) * cols + iu + 1;
      const d = (iv + 1) * cols + iu;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Alpha mask texture giving the curved 3D video stage crisp rounded corners.
 */
function createRoundedStageAlphaTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 380;
  c.height = 214;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, c.width, c.height);
  drawRoundedRect(ctx, 0, 0, c.width, c.height, 14);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Build a sculptural 3D stacked paper block underneath the active open sheet
 * so all fore-edges, top/bottom edges, and fanned paper thickness follow the open curve.
 */
function createCurvedStackGeo(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const cols = SEG_U + 1;
  const rows = SEG_V + 1;
  const { xs, zs } = evalRestingCurve(side);
  const topOffset = -0.006;

  // Bottom face extends slightly outward in a stepped fan so paper leaf edges gleam naturally between sheet & hardcover
  const bottomXs = new Float32Array(cols);
  const bottomZs = new Float32Array(cols);
  const ds = PAGE_W / SEG_U;
  for (let iu = 0; iu < cols; iu++) {
    const uFrac = iu / SEG_U;
    const angle = 0.072;
    const dist = iu * ds;
    // Slight outward stepped slope along fore-edge so individual leaves catch studio light from above
    const fanExpand = 1.0 + 0.032 * Math.pow(uFrac, 1.4);
    bottomXs[iu] = side * Math.cos(angle) * dist * fanExpand;
    bottomZs[iu] = SPINE_Z - STACK_THICK + Math.sin(angle) * dist * fanExpand;
  }

  const posList: number[] = [];
  const uvList: number[] = [];
  const indices: number[] = [];
  let vertOffset = 0;

  const pushSideGrid = (
    uValues: Float32Array,
    topX: Float32Array,
    topZ: Float32Array,
    botX: Float32Array,
    botZ: Float32Array,
    yConst: number,
    flipWinding: boolean,
  ) => {
    const n = uValues.length;
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < n; i++) {
        posList.push(row === 0 ? topX[i] : botX[i], yConst, row === 0 ? topZ[i] + topOffset : botZ[i]);
        uvList.push(i / (n - 1), row);
      }
    }
    for (let i = 0; i < n - 1; i++) {
      const a = vertOffset + i;
      const b = vertOffset + i + 1;
      const c = vertOffset + n + i + 1;
      const d = vertOffset + n + i;
      if (!flipWinding) {
        indices.push(a, b, d, b, c, d);
      } else {
        indices.push(a, d, b, b, d, c);
      }
    }
    vertOffset += n * 2;
  };

  const uArr = new Float32Array(cols);
  for (let i = 0; i < cols; i++) uArr[i] = i / SEG_U;

  // Top edge (y = +PAGE_H/2) & Bottom edge (y = -PAGE_H/2)
  pushSideGrid(uArr, xs, zs, bottomXs, bottomZs, PAGE_H / 2, side === 1);
  pushSideGrid(uArr, xs, zs, bottomXs, bottomZs, -PAGE_H / 2, side !== 1);

  // Outer Fore-edge wall (`iu = SEG_U`)
  const foreTopX = xs[SEG_U];
  const foreTopZ = zs[SEG_U] + topOffset;
  const foreBotX = bottomXs[SEG_U];
  const foreBotZ = bottomZs[SEG_U];
  for (let row = 0; row < 2; row++) {
    for (let iv = 0; iv < rows; iv++) {
      const y = (iv / SEG_V - 0.5) * PAGE_H;
      posList.push(row === 0 ? foreTopX : foreBotX, y, row === 0 ? foreTopZ : foreBotZ);
      uvList.push(iv / SEG_V, row);
    }
  }
  for (let iv = 0; iv < SEG_V; iv++) {
    const a = vertOffset + iv;
    const b = vertOffset + iv + 1;
    const c = vertOffset + rows + iv + 1;
    const d = vertOffset + rows + iv;
    if (side === 1) {
      indices.push(a, d, b, b, d, c);
    } else {
      indices.push(a, b, d, b, c, d);
    }
  }
  vertOffset += rows * 2;

  // Spine wall near gutter (`iu = 0`)
  const spTopX = xs[0];
  const spTopZ = zs[0] + topOffset;
  const spBotX = bottomXs[0];
  const spBotZ = bottomZs[0];
  for (let row = 0; row < 2; row++) {
    for (let iv = 0; iv < rows; iv++) {
      const y = (iv / SEG_V - 0.5) * PAGE_H;
      posList.push(row === 0 ? spTopX : spBotX, y, row === 0 ? spTopZ : spBotZ);
      uvList.push(iv / SEG_V, row);
    }
  }
  for (let iv = 0; iv < SEG_V; iv++) {
    const a = vertOffset + iv;
    const b = vertOffset + iv + 1;
    const c = vertOffset + rows + iv + 1;
    const d = vertOffset + rows + iv;
    if (side === 1) {
      indices.push(a, b, d, b, c, d);
    } else {
      indices.push(a, d, b, b, d, c);
    }
  }

  geo.setAttribute("position", new THREE.Float32BufferAttribute(posList, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvList, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Create a pair of dual-sided high-resolution turning geometries whose vertex positions
 * and winding match `fromSide` (`-1` left -> right in RTL forward; `1` right -> left in RTL back).
 */
function createTurningSheetPairGeo(): {
  frontGeo: THREE.BufferGeometry;
  backGeo: THREE.BufferGeometry;
} {
  const cols = SEG_U + 1;
  const rows = SEG_V + 1;
  const count = cols * rows;

  const frontGeo = new THREE.BufferGeometry();
  const backGeo = new THREE.BufferGeometry();

  frontGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  frontGeo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));

  backGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  backGeo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));

  return { frontGeo, backGeo };
}

function configureTurningTopology(
  frontGeo: THREE.BufferGeometry,
  backGeo: THREE.BufferGeometry,
  fromSide: -1 | 1,
) {
  const cols = SEG_U + 1;
  const toSide: -1 | 1 = fromSide === -1 ? 1 : -1;

  const frontUv = frontGeo.getAttribute("uv") as THREE.BufferAttribute;
  const backUv = backGeo.getAttribute("uv") as THREE.BufferAttribute;

  for (let iv = 0; iv <= SEG_V; iv++) {
    const vFrac = iv / SEG_V;
    for (let iu = 0; iu <= SEG_U; iu++) {
      const idx = iv * cols + iu;
      const uFrac = iu / SEG_U;
      frontUv.setXY(idx, fromSide === 1 ? uFrac : 1 - uFrac, vFrac);
      backUv.setXY(idx, toSide === 1 ? uFrac : 1 - uFrac, vFrac);
    }
  }
  frontUv.needsUpdate = true;
  backUv.needsUpdate = true;

  const frontIdx: number[] = [];
  const backIdx: number[] = [];
  for (let iv = 0; iv < SEG_V; iv++) {
    for (let iu = 0; iu < SEG_U; iu++) {
      const a = iv * cols + iu;
      const b = iv * cols + iu + 1;
      const c = (iv + 1) * cols + iu + 1;
      const d = (iv + 1) * cols + iu;
      if (fromSide === 1) {
        frontIdx.push(a, b, d, b, c, d);
        backIdx.push(a, d, b, b, d, c);
      } else {
        frontIdx.push(a, d, b, b, d, c);
        backIdx.push(a, b, d, b, c, d);
      }
    }
  }
  frontGeo.setIndex(frontIdx);
  backGeo.setIndex(backIdx);
}

/**
 * Inextensible cylindrical + corner-curl paper physics deformer.
 * Guarantees C1 continuity with `evalRestingCurve` at both `progress = 0` and `progress = 1`.
 */
function deformTurningSheet(
  frontGeo: THREE.BufferGeometry,
  backGeo: THREE.BufferGeometry,
  progress: number,
  fromSide: -1 | 1,
  grabV: number,
  isHoverOnly: boolean,
) {
  const p = clamp(progress, 0, 1);
  const toSide: -1 | 1 = fromSide === -1 ? 1 : -1;
  const cols = SEG_U + 1;
  const rows = SEG_V + 1;
  const ds = PAGE_W / SEG_U;

  const frontPos = frontGeo.getAttribute("position") as THREE.BufferAttribute;
  const backPos = backGeo.getAttribute("position") as THREE.BufferAttribute;

  const bell = Math.sin(Math.PI * p);

  for (let iv = 0; iv < rows; iv++) {
    const vFrac = iv / SEG_V;
    const vNorm = vFrac * 2 - 1; // -1 (bottom) to +1 (top)
    const y = vNorm * (PAGE_H / 2);
    const grabDist = clamp(Math.abs(vNorm - grabV) * 0.5, 0, 1);

    let cx = 0;
    let cz = SPINE_Z + 0.008;

    frontPos.setXYZ(iv * cols, cx, y, cz);
    backPos.setXYZ(iv * cols, cx, y, cz - 0.004);

    for (let iu = 1; iu <= SEG_U; iu++) {
      const uMid = (iu - 0.5) / SEG_U;
      const restSlope = evalRestingSlope(uMid);

      const startAngle = fromSide === -1 ? Math.PI - restSlope : restSlope;
      const endAngle = toSide === -1 ? Math.PI - restSlope : restSlope;

      // Corner hover preview gently curls only outer 38% near cursor without moving spine
      const hoverWeight = isHoverOnly ? Math.pow(clamp((uMid - 0.48) / 0.52, 0, 1), 1.65) : 1;

      // Early peel: outer corner lifts ahead of spine; mid-late turn: spine settles first while outer whips gracefully
      const waveBias =
        bell *
        (0.22 * uMid * (1 - 2.05 * p) - 0.14 * uMid * grabDist) *
        hoverWeight;
      const localP = clamp(p * hoverWeight + waveBias, 0, 1);
      const sPhi = smoothstep(localP);

      const baseAngle = startAngle + (endAngle - startAngle) * sPhi;

      // Flexible S-curve + cylindrical paper curl along sheet radius
      const curlAmp = isHoverOnly ? bell * 1.35 * hoverWeight : bell;
      const curlWave =
        toSide *
        curlAmp *
        (0.56 * Math.sin(uMid * Math.PI * 1.1) -
          0.32 * Math.sin(uMid * Math.PI * 2.0) * (localP - 0.34));
      // Subtle diagonal skew from lifted corner
      const cornerTilt =
        toSide * curlAmp * 0.14 * uMid * (1 - grabDist) * Math.sin(uMid * Math.PI * 0.5);

      const finalAngle = baseAngle + curlWave + cornerTilt;
      cx += Math.cos(finalAngle) * ds;
      cz += Math.sin(finalAngle) * ds;

      // Offset back face inward along sheet normal (~-0.0045) to eliminate z-fighting
      const nx = -Math.sin(finalAngle) * fromSide;
      const nz = Math.cos(finalAngle) * fromSide;
      const offset = 0.0045;

      const idx = iv * cols + iu;
      frontPos.setXYZ(idx, cx, y, cz);
      backPos.setXYZ(idx, cx - nx * offset, y, cz - nz * offset);
    }
  }

  frontPos.needsUpdate = true;
  backPos.needsUpdate = true;
  frontGeo.computeVertexNormals();
  backGeo.computeVertexNormals();
}

/**
 * Create a curved recessed binding cradle spine mesh sitting cleanly flush behind the hardcover covers.
 */
function createCradleSpineGeo(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.22, 0.22, 5.22, 28, 1, true, Math.PI * 0.62, Math.PI * 0.76);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Create a natural catenary silk bookmark ribbon hugging the central gutter and barely peeking at the bottom.
 */
function createRibbonBookmarkGeo(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.01, 2.34, -0.02),
    new THREE.Vector3(0.015, 0.45, 0.018),
    new THREE.Vector3(0.02, -1.65, 0.022),
    new THREE.Vector3(0.06, -2.38, 0.055),
    new THREE.Vector3(0.14, -2.56, 0.01),
  ]);
  const segments = 24;
  const pts = curve.getPoints(segments);
  const halfW = 0.044;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const p = pts[i];
    const t = i / segments;
    pos.push(p.x - halfW, p.y, p.z);
    pos.push(p.x + halfW, p.y, p.z);
    uv.push(0, t, 1, t);
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2 + 1;
    const d = (i + 1) * 2;
    idx.push(a, b, d, b, c, d);
  }
  // Swallowtail notch tip at the last segment
  const tipStart = pos.length / 3;
  const last = pts[segments];
  pos.push(last.x - halfW, last.y - 0.08, last.z - 0.01);
  pos.push(last.x, last.y - 0.02, last.z - 0.005);
  pos.push(last.x + halfW, last.y - 0.08, last.z - 0.01);
  uv.push(0, 1, 0.5, 0.96, 1, 1);
  const prevL = segments * 2;
  const prevR = segments * 2 + 1;
  idx.push(prevL, prevR, tipStart + 1);
  idx.push(prevL, tipStart + 1, tipStart);
  idx.push(prevR, tipStart + 2, tipStart + 1);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * Generate delicate striated paper-stack edge texture so page blocks show layered sheets.
 */
function createPaperEdgeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#EFE7DC";
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 2) {
    const tone = y % 6 === 0 ? "#D8C9B8" : y % 4 === 0 ? "#E6DACB" : "#FAF5EE";
    ctx.fillStyle = tone;
    ctx.fillRect(0, y, 256, 1.4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generate soft radial table shadow under the open book.
 */
function createStudioShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(256, 192, 40, 256, 192, 240);
  grad.addColorStop(0, "rgba(26, 18, 14, 0.28)");
  grad.addColorStop(0.55, "rgba(35, 24, 18, 0.14)");
  grad.addColorStop(0.85, "rgba(35, 24, 18, 0.04)");
  grad.addColorStop(1, "rgba(35, 24, 18, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft dynamic directional shadow cast by the turning sheet onto resting pages.
 */
function createDynamicPageShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, "rgba(24, 16, 12, 0.34)");
  g.addColorStop(0.45, "rgba(24, 16, 12, 0.12)");
  g.addColorStop(1, "rgba(24, 16, 12, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

let cachedPaperGrainCanvas: HTMLCanvasElement | null = null;
function getPaperGrainCanvas(): HTMLCanvasElement {
  if (cachedPaperGrainCanvas) return cachedPaperGrainCanvas;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const imgData = ctx.createImageData(256, 256);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = 225 + ((i * 2654435761) % 30);
    d[i] = n;
    d[i + 1] = n - 4;
    d[i + 2] = n - 10;
    d[i + 3] = 28;
  }
  ctx.putImageData(imgData, 0, 0);
  cachedPaperGrainCanvas = c;
  return c;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.min(boxW / iw, boxH / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = boxX + (boxW - dw) / 2;
  const dy = boxY + (boxH - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign = "right",
): number {
  ctx.textAlign = align;
  const words = text.split(" ");
  let line = "";
  let curY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, curY);
      line = words[i] + " ";
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, curY);
    curY += lineHeight;
  }
  return curY;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCornerBotanical(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = "rgba(182, 140, 74, 0.56)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.lineTo(0, 0);
  ctx.lineTo(42, 0);
  ctx.stroke();

  ctx.strokeStyle = "rgba(122, 75, 96, 0.34)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(8, 28);
  ctx.quadraticCurveTo(8, 8, 28, 8);
  ctx.stroke();

  ctx.fillStyle = "rgba(182, 140, 74, 0.72)";
  ctx.beginPath();
  ctx.arc(10, 10, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function createPageTexture(
  spread: BookSpreadData,
  side: "right" | "left",
  loadedImages: Record<string, HTMLImageElement>,
  posterVideo?: HTMLVideoElement | null,
): THREE.CanvasTexture {
  const W = 1152;
  const H = 1392;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.direction = "rtl";

  // Warm parchment paper gradient
  const bg = ctx.createLinearGradient(side === "right" ? 0 : W, 0, side === "right" ? W : 0, H);
  bg.addColorStop(0, "#EFE5D6");
  bg.addColorStop(0.12, "#FBF7F0");
  bg.addColorStop(0.65, "#FCF9F4");
  bg.addColorStop(1, "#F4ECE0");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle physical paper grain overlay
  const grain = ctx.createPattern(getPaperGrainCanvas(), "repeat");
  if (grain) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Deep organic spine crease ambient occlusion shadow
  const spineW = 128;
  if (side === "right") {
    const sg = ctx.createLinearGradient(0, 0, spineW, 0);
    sg.addColorStop(0, "rgba(38, 24, 18, 0.25)");
    sg.addColorStop(0.28, "rgba(38, 24, 18, 0.10)");
    sg.addColorStop(1, "rgba(38, 24, 18, 0)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, spineW, H);
  } else {
    const sg = ctx.createLinearGradient(W, 0, W - spineW, 0);
    sg.addColorStop(0, "rgba(38, 24, 18, 0.25)");
    sg.addColorStop(0.28, "rgba(38, 24, 18, 0.10)");
    sg.addColorStop(1, "rgba(38, 24, 18, 0)");
    ctx.fillStyle = sg;
    ctx.fillRect(W - spineW, 0, spineW, H);
  }

  // Fine double editorial inner border
  ctx.strokeStyle = "rgba(182, 140, 74, 0.28)";
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 10);
  ctx.stroke();

  drawCornerBotanical(ctx, W - 56, 56, -1, 1);
  drawCornerBotanical(ctx, 56, 56, 1, 1);
  drawCornerBotanical(ctx, W - 56, H - 56, -1, -1);
  drawCornerBotanical(ctx, 56, H - 56, 1, -1);

  const fontName = "'Vazirmatn RD UI FD', 'Vazirmatn', Tahoma, sans-serif";
  const faDigits = ["۰۱", "۰۲", "۰۳", "۰۴", "۰۵"];

  if (side === "right") {
    // Subtle Warm Plum top-right cloth ribbon marker
    ctx.fillStyle = "#7A4B60";
    ctx.beginPath();
    ctx.moveTo(W - 196, 0);
    ctx.lineTo(W - 144, 0);
    ctx.lineTo(W - 144, 86);
    ctx.lineTo(W - 170, 66);
    ctx.lineTo(W - 196, 86);
    ctx.closePath();
    ctx.fill();

    // Editorial chapter kicker
    ctx.fillStyle = "#7A4B60";
    ctx.font = `700 21px ${fontName}`;
    ctx.textAlign = "right";
    ctx.fillText(spread.chapter, W - 92, 108);

    // Delicate gold-rose separator rule
    ctx.strokeStyle = "rgba(182, 140, 74, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W - 92, 126);
    ctx.lineTo(W - 310, 126);
    ctx.stroke();

    // Main title
    ctx.fillStyle = "#172343";
    ctx.font = `800 46px ${fontName}`;
    ctx.fillText(spread.rightTitle, W - 92, 186);

    // Lead copy
    ctx.fillStyle = "#524136";
    ctx.font = `400 26px ${fontName}`;
    let curY = wrapText(ctx, spread.rightLead, W - 92, 246, W - 188, 44, "right");

    // Numbered botanical ritual steps
    curY += 36;
    spread.rightBullets.forEach((b, idx) => {
      // Soft plum-gold numbered medallion
      ctx.fillStyle = "#EFE5DE";
      ctx.beginPath();
      ctx.arc(W - 110, curY - 10, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(122, 75, 96, 0.38)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#7A4B60";
      ctx.font = `700 18px ${fontName}`;
      ctx.textAlign = "center";
      ctx.fillText(faDigits[idx] ?? String(idx + 1), W - 110, curY - 4);

      ctx.fillStyle = "#231A15";
      ctx.font = `500 25px ${fontName}`;
      curY = wrapText(ctx, b, W - 144, curY, W - 246, 40, "right");
      curY += 20;
    });

    // Editorial Spotlight Card at bottom of right page
    const cardY = H - 398;
    drawRoundedRect(ctx, 88, cardY, W - 176, 256, 24);
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "#D8C8BC";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Soft halo behind spotlight image
    const halo = ctx.createRadialGradient(204, cardY + 128, 12, 204, cardY + 128, 96);
    halo.addColorStop(0, "rgba(195, 138, 163, 0.20)");
    halo.addColorStop(1, "rgba(239, 229, 222, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(204, cardY + 128, 96, 0, Math.PI * 2);
    ctx.fill();

    const img = loadedImages[spread.rightImage];
    if (img) {
      drawImageContain(ctx, img, 118, cardY + 34, 172, 188);
    }

    ctx.fillStyle = "#7A4B60";
    ctx.font = `700 19px ${fontName}`;
    ctx.textAlign = "right";
    ctx.fillText("محصول کانونی فصل", W - 122, cardY + 56);

    ctx.fillStyle = "#172343";
    ctx.font = `800 32px ${fontName}`;
    ctx.fillText(spread.rightHighlightTitle, W - 122, cardY + 100);

    ctx.fillStyle = "#624E42";
    ctx.font = `400 24px ${fontName}`;
    wrapText(ctx, spread.rightHighlightDesc, W - 122, cardY + 148, W - 430, 38, "right");

    // Folio Footer
    ctx.strokeStyle = "rgba(216, 200, 188, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(88, H - 104);
    ctx.lineTo(W - 88, H - 104);
    ctx.stroke();

    ctx.fillStyle = "#705649";
    ctx.font = `600 22px ${fontName}`;
    ctx.textAlign = "right";
    ctx.fillText(spread.chapter, W - 92, H - 64);
    ctx.textAlign = "left";
    ctx.fillText(spread.rightPageNum, 92, H - 64);
  } else {
    // Left Showcase Page (centered editorial layout)
    ctx.fillStyle = "#7A4B60";
    ctx.font = `700 20px ${fontName}`;
    ctx.textAlign = "center";
    ctx.fillText("گزیده علمی و ترکیبات", W / 2, 108);

    ctx.fillStyle = "#172343";
    ctx.font = `800 44px ${fontName}`;
    ctx.fillText(spread.leftTitle, W / 2, 166);

    ctx.fillStyle = "#524136";
    ctx.font = `400 25px ${fontName}`;
    wrapText(ctx, spread.leftLead, W / 2, 224, W - 196, 40, "center");

    // Framed 16:9 clinical video stage (live curved VideoTexture renders above it; poster frame keeps page-turns seamless)
    drawRoundedRect(ctx, VIDEO_STAGE_X - 4, VIDEO_STAGE_Y - 4, VIDEO_STAGE_W + 8, VIDEO_STAGE_H + 8, 28);
    ctx.fillStyle = "#E9DFD2";
    ctx.fill();
    ctx.strokeStyle = "rgba(182, 140, 74, 0.48)";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.save();
    drawRoundedRect(ctx, VIDEO_STAGE_X, VIDEO_STAGE_Y, VIDEO_STAGE_W, VIDEO_STAGE_H, 24);
    ctx.clip();

    const pGrad = ctx.createLinearGradient(VIDEO_STAGE_X, VIDEO_STAGE_Y, VIDEO_STAGE_X, VIDEO_STAGE_Y + VIDEO_STAGE_H);
    pGrad.addColorStop(0, "#EFE6DA");
    pGrad.addColorStop(1, "#E4D8C9");
    ctx.fillStyle = pGrad;
    ctx.fillRect(VIDEO_STAGE_X, VIDEO_STAGE_Y, VIDEO_STAGE_W, VIDEO_STAGE_H);

    if (posterVideo && posterVideo.readyState >= 2 && posterVideo.videoWidth > 0 && posterVideo.videoHeight > 0) {
      const stageRatio = VIDEO_STAGE_W / VIDEO_STAGE_H;
      const vidRatio = posterVideo.videoWidth / posterVideo.videoHeight;
      let dw = VIDEO_STAGE_W;
      let dh = VIDEO_STAGE_H;
      if (vidRatio > stageRatio) {
        dh = VIDEO_STAGE_H;
        dw = dh * vidRatio;
      } else {
        dw = VIDEO_STAGE_W;
        dh = dw / vidRatio;
      }
      const dx = VIDEO_STAGE_X + (VIDEO_STAGE_W - dw) / 2;
      const dy = VIDEO_STAGE_Y + (VIDEO_STAGE_H - dh) / 2;
      ctx.drawImage(posterVideo, dx, dy, dw, dh);
    }
    ctx.restore();

    // Two clean editorial specification columns (authentic print cards)
    const cardW = (W - 176 - 32) / 2;
    spread.leftProducts.forEach((prod, idx) => {
      const cx = idx === 0 ? 88 + cardW + 32 : 88;
      const cy = 760;
      drawRoundedRect(ctx, cx, cy, cardW, 466, 24);
      ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
      ctx.fill();
      ctx.strokeStyle = "#D8C8BC";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Subtle print folio badge
      drawRoundedRect(ctx, cx + cardW - 156, cy + 30, 122, 36, 18);
      ctx.fillStyle = "#EFE5DE";
      ctx.fill();
      ctx.fillStyle = prod.btnColor;
      ctx.font = `700 18px ${fontName}`;
      ctx.textAlign = "center";
      ctx.fillText(idx === 0 ? "فرمول ۰۱" : "فرمول ۰۲", cx + cardW - 95, cy + 54);

      ctx.fillStyle = "#172343";
      ctx.font = `800 31px ${fontName}`;
      ctx.textAlign = "right";
      ctx.fillText(prod.name, cx + cardW - 34, cy + 114);

      // Decorative accent bar
      ctx.fillStyle = prod.btnColor;
      ctx.fillRect(cx + cardW - 86, cy + 132, 52, 3);

      ctx.fillStyle = "#524136";
      ctx.font = `400 24px ${fontName}`;
      wrapText(ctx, prod.desc, cx + cardW - 34, cy + 178, cardW - 68, 40, "right");

      // Subtle editorial callout tag referencing the live shop shelf below
      drawRoundedRect(ctx, cx + 34, cy + 378, cardW - 68, 52, 16);
      ctx.fillStyle = "rgba(239, 229, 222, 0.75)";
      ctx.fill();
      ctx.strokeStyle = "rgba(182, 140, 74, 0.3)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = "#705649";
      ctx.font = `600 19px ${fontName}`;
      ctx.textAlign = "center";
      ctx.fillText("انتخاب سریع در نوار پایین ↓", cx + cardW / 2, cy + 410);
    });

    // Folio Footer
    ctx.strokeStyle = "rgba(216, 200, 188, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(88, H - 104);
    ctx.lineTo(W - 88, H - 104);
    ctx.stroke();

    ctx.fillStyle = "#705649";
    ctx.font = `600 22px ${fontName}`;
    ctx.textAlign = "right";
    ctx.fillText(spread.leftFooter, W - 92, H - 64);
    ctx.textAlign = "left";
    ctx.fillText(spread.leftPageNum, 92, H - 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Pure Three.js 3D Hardcover Open Book with sculpted resting page arches,
 * striated page blocks, flush recessed spine + woven endbands, silk catenary ribbon,
 * corner-hover lift cue, interactive drag-to-turn, and true cylindrical vertex-deformed page turning.
 */
export default function ThreeBookCanvas({
  spreads,
  spreadIndex,
  isZoomed,
  zoomLevel,
  isFullscreen,
  onTurnPage,
}: ThreeBookCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoHostRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isHoveringBook, setIsHoveringBook] = useState(false);
  const [isHoveringVideo, setIsHoveringVideo] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const bookGroupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const videoStageMeshRef = useRef<THREE.Mesh | null>(null);
  const raycasterRef = useRef<THREE.Raycaster | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const videoSlotsRef = useRef<Record<string, { video: HTMLVideoElement; tex: THREE.VideoTexture; ready: boolean }>>({});
  const videoStageMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const videoReadyRef = useRef<boolean>(false);
  const isHoveringBookRef = useRef<boolean>(false);
  const startedOnVideoRef = useRef<boolean>(false);
  const modalContainerRef = useRef<HTMLDivElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const rightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const leftMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const flipPivotRef = useRef<THREE.Group | null>(null);
  const flipFrontMeshRef = useRef<THREE.Mesh | null>(null);
  const flipBackMeshRef = useRef<THREE.Mesh | null>(null);
  const flipFrontGeoRef = useRef<THREE.BufferGeometry | null>(null);
  const flipBackGeoRef = useRef<THREE.BufferGeometry | null>(null);
  const flipFrontMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const flipBackMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const castShadowMeshRef = useRef<THREE.Mesh | null>(null);
  const castShadowMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const texturesRef = useRef<Array<{ right: THREE.CanvasTexture; left: THREE.CanvasTexture }>>([]);
  const prevSpreadRef = useRef<number>(spreadIndex);
  const initialSpreadRef = useRef<number>(spreadIndex);
  const spreadIndexRef = useRef<number>(spreadIndex);
  spreadIndexRef.current = spreadIndex;

  const targetTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetZoomRef = useRef<number>(1);
  const isFlippingRef = useRef<boolean>(false);

  // Interactive hover corner lift + drag-to-turn state
  const hoverStateRef = useRef<{ side: -1 | 1 | 0; targetCurl: number; currentCurl: number; grabV: number }>({
    side: 0,
    targetCurl: 0,
    currentCurl: 0,
    grabV: -0.65,
  });
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    moved: boolean;
    side: -1 | 1;
    progress: number;
    targetIndex: number;
    grabV: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    moved: false,
    side: -1,
    progress: 0,
    targetIndex: spreadIndex,
    grabV: -0.65,
  });
  const skipNextAutoFlipRef = useRef<boolean>(false);

  useEffect(() => {
    targetZoomRef.current = zoomLevel ?? (isZoomed ? 1.15 : 1);
  }, [isZoomed, zoomLevel]);

  useEffect(() => {
    const t1 = window.setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
    const t2 = window.setTimeout(() => window.dispatchEvent(new Event("resize")), 260);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isFullscreen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 1040;
    const height = container.clientHeight || 580;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    cameraRef.current = camera;
    raycasterRef.current = new THREE.Raycaster();
    const applyCameraFraming = (w: number, h: number) => {
      const aspect = Math.max(0.55, w / Math.max(1, h));
      camera.aspect = aspect;
      const halfFovRad = (34 * Math.PI) / 360;
      const halfSpan = w < 640 ? 4.35 : 5.05;
      const neededZ = halfSpan / (Math.tan(halfFovRad) * aspect);
      const camZ = Math.max(w < 640 ? 8.2 : 9.5, neededZ);
      camera.position.set(0, 1.55 * (camZ / 9.5), camZ * 0.96);
      camera.lookAt(0, -0.04, 0);
      camera.updateProjectionMatrix();
    };
    applyCameraFraming(width, height);

    // Three-point warm clinical luxury lighting
    const hemiLight = new THREE.HemisphereLight(0xfff9f0, 0xd8c8bc, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffcf6, 1.38);
    keyLight.position.set(4.2, 7.8, 7.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 512;
    keyLight.shadow.mapSize.height = 512;
    scene.add(keyLight);

    const rimRose = new THREE.PointLight(0xc38aa3, 1.15, 18);
    rimRose.position.set(-5.8, 3.0, 4.2);
    scene.add(rimRose);

    const rimGold = new THREE.PointLight(0xe5c78a, 0.95, 16);
    rimGold.position.set(5.5, -1.8, 4.0);
    scene.add(rimGold);

    // Soft studio ambient surface shadow behind/beneath book
    const studioShadowTex = createStudioShadowTexture();
    const shadowPlaneGeo = new THREE.PlaneGeometry(11.6, 7.4);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: studioShadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const studioShadow = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    studioShadow.position.set(0, -0.22, -0.62);
    scene.add(studioShadow);

    // 3D Open Book Group
    const bookGroup = new THREE.Group();
    bookGroup.rotation.x = -0.16;
    scene.add(bookGroup);
    bookGroupRef.current = bookGroup;

    const coverMat = new THREE.MeshStandardMaterial({
      color: 0x172343,
      roughness: 0.44,
      metalness: 0.18,
    });
    const endpaperMat = new THREE.MeshStandardMaterial({
      color: 0x3f2634,
      roughness: 0.65,
      metalness: 0.08,
    });
    const spineClothMat = new THREE.MeshStandardMaterial({
      color: 0x5c3448,
      roughness: 0.42,
      metalness: 0.22,
      side: THREE.DoubleSide,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xdab977,
      roughness: 0.28,
      metalness: 0.78,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xc59a5b,
      roughness: 0.34,
      metalness: 0.36,
      side: THREE.DoubleSide,
    });
    const edgeTex = createPaperEdgeTexture();
    const stackMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      color: 0xfbf5ec,
      emissive: 0xefe5d6,
      emissiveIntensity: 0.16,
      roughness: 0.78,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });

    // Left & Right Hardcover Boards (beveled rounded boards in V-cradle, recessed behind curved pages)
    const coverGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(4.30, 5.20, 0.13), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.022,
      bevelSegments: 3,
    });
    coverGeo.center();
    const leftCover = new THREE.Mesh(coverGeo, coverMat);
    leftCover.position.set(-2.22, 0, -0.17);
    leftCover.rotation.y = 0.072;
    leftCover.castShadow = true;
    bookGroup.add(leftCover);

    const rightCover = new THREE.Mesh(coverGeo, coverMat);
    rightCover.position.set(2.22, 0, -0.17);
    rightCover.rotation.y = -0.072;
    rightCover.castShadow = true;
    bookGroup.add(rightCover);

    // Inner deep mauve endpaper trim just inside cover edges
    const endpaperGeo = new THREE.BoxGeometry(4.16, 5.08, 0.02);
    const leftEndpaper = new THREE.Mesh(endpaperGeo, endpaperMat);
    leftEndpaper.position.set(-2.19, 0, -0.11);
    leftEndpaper.rotation.y = 0.072;
    bookGroup.add(leftEndpaper);

    const rightEndpaper = new THREE.Mesh(endpaperGeo, endpaperMat);
    rightEndpaper.position.set(2.19, 0, -0.11);
    rightEndpaper.rotation.y = -0.072;
    bookGroup.add(rightEndpaper);

    // Flush Curved Binding Cradle Spine (never extends vertically past covers)
    const spineGeo = createCradleSpineGeo();
    const spine = new THREE.Mesh(spineGeo, spineClothMat);
    spine.position.set(0, 0, -0.13);
    bookGroup.add(spine);

    // Woven cream/plum headbands tucked flush inside top & bottom spine crevice
    const headbandGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.18, 12);
    headbandGeo.rotateZ(Math.PI / 2);
    [-2.43, 2.43].forEach((yPos) => {
      const hb = new THREE.Mesh(headbandGeo, goldMat);
      hb.position.set(0, yPos, -0.06);
      bookGroup.add(hb);
    });

    // Subtle catenary silk bookmark ribbon hugging the gutter & peeking cleanly below pages
    const ribbonGeo = createRibbonBookmarkGeo();
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    bookGroup.add(ribbonMesh);

    // Sculpted 3D Curved Stacked Page Blocks (Left + Right with striated page-leaf edges)
    const leftStackGeo = createCurvedStackGeo(-1);
    const rightStackGeo = createCurvedStackGeo(1);
    const leftStack = new THREE.Mesh(leftStackGeo, stackMat);
    leftStack.castShadow = true;
    bookGroup.add(leftStack);

    const rightStack = new THREE.Mesh(rightStackGeo, stackMat);
    rightStack.castShadow = true;
    bookGroup.add(rightStack);

    // Build initial high-res editorial page textures
    let disposed = false;
    let pendingTextureRebuild = false;
    const loadedImgs: Record<string, HTMLImageElement> = {};
    const slots: Record<string, { video: HTMLVideoElement; tex: THREE.VideoTexture; ready: boolean }> = {};
    const buildAllTextures = () => {
      if (disposed) return;
      if (isFlippingRef.current || dragStateRef.current.active) {
        pendingTextureRebuild = true;
        return;
      }
      pendingTextureRebuild = false;
      texturesRef.current.forEach((t) => {
        t.right.dispose();
        t.left.dispose();
      });
      texturesRef.current = spreads.map((sp, spIdx) => {
        const posterSlot = slots[getSpreadVideoConfig(spIdx).src];
        return {
          right: createPageTexture(sp, "right", loadedImgs),
          left: createPageTexture(sp, "left", loadedImgs, posterSlot?.video),
        };
      });
      const curIdx = spreadIndexRef.current;
      if (rightMatRef.current && texturesRef.current[curIdx]) {
        rightMatRef.current.map = texturesRef.current[curIdx].right;
        rightMatRef.current.needsUpdate = true;
      }
      if (leftMatRef.current && texturesRef.current[curIdx]) {
        leftMatRef.current.map = texturesRef.current[curIdx].left;
        leftMatRef.current.needsUpdate = true;
      }
    };

    // Static curved open page meshes matching exact stacked curve
    const rightPageGeo = createStaticCurvedPageGeo(1);
    const leftPageGeo = createStaticCurvedPageGeo(-1);

    const rightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.76,
      metalness: 0.01,
    });
    const leftMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.76,
      metalness: 0.01,
    });
    rightMatRef.current = rightMat;
    leftMatRef.current = leftMat;

    const rightPageMesh = new THREE.Mesh(rightPageGeo, rightMat);
    bookGroup.add(rightPageMesh);

    const leftPageMesh = new THREE.Mesh(leftPageGeo, leftMat);
    bookGroup.add(leftPageMesh);

    // Preload curved 3D video slots for each spread (plays on book hover)
    const uniqueSrcs = Array.from(new Set(Object.values(SPREAD_VIDEOS).map((v) => v.src)));
    const cleanupListeners: Array<() => void> = [];

    uniqueSrcs.forEach((src) => {
      const vid = document.createElement("video");
      vid.src = src;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = "auto";
      vid.crossOrigin = "anonymous";
      // Attach to a hidden off-layout host in the live DOM so browsers do not throttle decoding
      if (videoHostRef.current) {
        videoHostRef.current.appendChild(vid);
      }

      const tex = new THREE.VideoTexture(vid);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;

      const slot = { video: vid, tex, ready: false };
      slots[src] = slot;

      const onLoaded = () => {
        if (disposed) return;
        slot.ready = true;
        let didSeek = false;
        if (vid.currentTime < 0.1 && vid.paused) {
          try {
            vid.currentTime = 0.6;
            didSeek = true;
          } catch {
            // keep frame 0
          }
        }
        tex.needsUpdate = true;
        if (!didSeek) {
          buildAllTextures();
        }
        const activeSrc = getSpreadVideoConfig(spreadIndexRef.current).src;
        if (src === activeSrc) {
          videoReadyRef.current = true;
          if (isHoveringBookRef.current && vid.paused) {
            void vid.play().catch(() => undefined);
          }
        }
      };
      const onSeeked = () => {
        if (disposed) return;
        slot.ready = true;
        tex.needsUpdate = true;
        buildAllTextures();
        if (src === getSpreadVideoConfig(spreadIndexRef.current).src) {
          videoReadyRef.current = true;
        }
      };
      vid.addEventListener("loadeddata", onLoaded);
      vid.addEventListener("seeked", onSeeked);
      vid.load();
      if (vid.readyState >= 2) {
        onLoaded();
      }
      cleanupListeners.push(() => {
        vid.removeEventListener("loadeddata", onLoaded);
        vid.removeEventListener("seeked", onSeeked);
        vid.pause();
        vid.removeAttribute("src");
        vid.load();
        vid.remove();
        tex.dispose();
      });
    });

    videoSlotsRef.current = slots;
    const initCfg = getSpreadVideoConfig(initialSpreadRef.current);
    const initSlot = slots[initCfg.src] ?? Object.values(slots)[0];
    videoElRef.current = initSlot.video;

    const videoAlphaTex = createRoundedStageAlphaTexture();
    const videoStageGeo = createLeftVideoStageGeo();
    const videoStageMat = new THREE.MeshStandardMaterial({
      map: initSlot.tex,
      alphaMap: videoAlphaTex,
      transparent: true,
      roughness: 0.55,
      metalness: 0.02,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: initSlot.tex,
      emissiveIntensity: 0.24,
    });
    videoStageMatRef.current = videoStageMat;
    const videoStageMesh = new THREE.Mesh(videoStageGeo, videoStageMat);
    videoStageMesh.visible = false;
    videoStageMeshRef.current = videoStageMesh;
    bookGroup.add(videoStageMesh);

    // Soft dynamic cast shadow overlay during page turn
    const castShadowTex = createDynamicPageShadowTexture();
    const castShadowGeo = createStaticCurvedPageGeo(1);
    const castShadowMat = new THREE.MeshBasicMaterial({
      map: castShadowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    castShadowMatRef.current = castShadowMat;
    const castShadowMesh = new THREE.Mesh(castShadowGeo, castShadowMat);
    castShadowMesh.position.z = 0.0025;
    castShadowMesh.visible = false;
    bookGroup.add(castShadowMesh);
    castShadowMeshRef.current = castShadowMesh;

    // Dual-Sided Deformable Flexible Turning Page Assembly
    const flipPivot = new THREE.Group();
    flipPivot.visible = false;
    bookGroup.add(flipPivot);
    flipPivotRef.current = flipPivot;

    const { frontGeo, backGeo } = createTurningSheetPairGeo();
    configureTurningTopology(frontGeo, backGeo, -1);
    deformTurningSheet(frontGeo, backGeo, 0, -1, -0.65, false);
    flipFrontGeoRef.current = frontGeo;
    flipBackGeoRef.current = backGeo;

    const flipFrontMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.FrontSide,
    });
    const flipBackMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.FrontSide,
    });
    flipFrontMatRef.current = flipFrontMat;
    flipBackMatRef.current = flipBackMat;

    const flipFrontMesh = new THREE.Mesh(frontGeo, flipFrontMat);
    flipFrontMesh.castShadow = true;
    flipPivot.add(flipFrontMesh);
    flipFrontMeshRef.current = flipFrontMesh;

    const flipBackMesh = new THREE.Mesh(backGeo, flipBackMat);
    flipBackMesh.castShadow = true;
    flipPivot.add(flipBackMesh);
    flipBackMeshRef.current = flipBackMesh;

    // Subtle luxury ambient dust motes
    const particleCount = 32;
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 11;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 2 + 0.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x9b6b7d,
      size: 0.045,
      transparent: true,
      opacity: 0.24,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    buildAllTextures();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!disposed) buildAllTextures();
      });
    }

    const imgUrls = Array.from(
      new Set(
        spreads.flatMap((s) => [s.rightImage, ...s.leftProducts.map((p) => p.image)]),
      ),
    );
    let remaining = imgUrls.length;
    imgUrls.forEach((url) => {
      const im = new window.Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        loadedImgs[url] = im;
        remaining -= 1;
        if (remaining === 0 && !disposed) buildAllTextures();
      };
      im.onerror = () => {
        remaining -= 1;
      };
      im.src = url;
    });

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (bookGroupRef.current) {
        const targetX = -0.16 + targetTiltRef.current.x * 0.08;
        const targetY = targetTiltRef.current.y * 0.10;
        bookGroupRef.current.rotation.x += (targetX - bookGroupRef.current.rotation.x) * 0.08;
        bookGroupRef.current.rotation.y += (targetY - bookGroupRef.current.rotation.y) * 0.08;
        bookGroupRef.current.position.y = Math.sin(t * 1.15) * 0.03;

        const curScale = bookGroupRef.current.scale.x;
        const nextScale = curScale + (targetZoomRef.current - curScale) * 0.1;
        bookGroupRef.current.scale.set(nextScale, nextScale, nextScale);
      }

      // Subtle tactile corner hover curl when idle
      const hv = hoverStateRef.current;
      const cur = hv.currentCurl;
      const tgt = !isFlippingRef.current && !dragStateRef.current.active ? hv.targetCurl : 0;
      if (Math.abs(tgt - cur) > 0.0005 || tgt > 0) {
        hv.currentCurl += (tgt - cur) * 0.14;
        if (!isFlippingRef.current && !dragStateRef.current.active && flipPivotRef.current && flipFrontGeoRef.current && flipBackGeoRef.current) {
          if (hv.currentCurl > 0.002 && hv.side !== 0) {
            const idx = spreadIndexRef.current;
            const curTex = texturesRef.current[idx];
            const nextIdx = (idx + (hv.side === -1 ? 1 : -1) + spreads.length) % spreads.length;
            const targetTex = texturesRef.current[nextIdx];
            if (curTex && targetTex && flipFrontMatRef.current && flipBackMatRef.current) {
              configureTurningTopology(flipFrontGeoRef.current, flipBackGeoRef.current, hv.side);
              flipFrontMatRef.current.map = hv.side === -1 ? curTex.left : curTex.right;
              flipBackMatRef.current.map = hv.side === -1 ? targetTex.right : targetTex.left;
              flipFrontMatRef.current.needsUpdate = true;
              flipBackMatRef.current.needsUpdate = true;
              deformTurningSheet(flipFrontGeoRef.current, flipBackGeoRef.current, hv.currentCurl, hv.side, hv.grabV, true);
              flipPivotRef.current.visible = true;
            }
          } else if (hv.currentCurl <= 0.002) {
            flipPivotRef.current.visible = false;
          }
        }
      }

      const isTurning =
        isFlippingRef.current || (dragStateRef.current.active && dragStateRef.current.moved);
      if (pendingTextureRebuild && !isTurning && !dragStateRef.current.active) {
        buildAllTextures();
      }
      const activeCfg = getSpreadVideoConfig(spreadIndexRef.current);
      const activeSlot = slots[activeCfg.src];
      if (activeSlot && !activeSlot.ready && activeSlot.video.readyState >= 2) {
        activeSlot.ready = true;
        activeSlot.tex.needsUpdate = true;
        buildAllTextures();
      }
      const showVideo = Boolean(activeSlot?.ready) && !isTurning;
      videoStageMesh.visible = showVideo;
      if (activeSlot && videoStageMat.map !== activeSlot.tex) {
        videoStageMat.map = activeSlot.tex;
        videoStageMat.emissiveMap = activeSlot.tex;
        videoStageMat.needsUpdate = true;
      }
      if (showVideo && activeSlot && !activeSlot.video.paused && activeSlot.video.readyState >= 2) {
        activeSlot.tex.needsUpdate = true;
      }

      particles.rotation.y = t * 0.03;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1040;
      const h = container.clientHeight || 580;
      applyCameraFraming(w, h);
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      cleanupListeners.forEach((fn) => fn());
      videoSlotsRef.current = {};
      videoStageMatRef.current = null;
      videoElRef.current = null;
      videoStageMeshRef.current = null;
      cameraRef.current = null;
      raycasterRef.current = null;
      videoReadyRef.current = false;
      texturesRef.current.forEach((t) => {
        t.right.dispose();
        t.left.dispose();
      });
      coverGeo.dispose();
      endpaperGeo.dispose();
      spineGeo.dispose();
      headbandGeo.dispose();
      ribbonGeo.dispose();
      leftStackGeo.dispose();
      rightStackGeo.dispose();
      rightPageGeo.dispose();
      leftPageGeo.dispose();
      videoStageGeo.dispose();
      castShadowGeo.dispose();
      frontGeo.dispose();
      backGeo.dispose();
      shadowPlaneGeo.dispose();
      particleGeo.dispose();

      edgeTex.dispose();
      studioShadowTex.dispose();
      castShadowTex.dispose();
      videoAlphaTex.dispose();

      coverMat.dispose();
      endpaperMat.dispose();
      spineClothMat.dispose();
      goldMat.dispose();
      ribbonMat.dispose();
      stackMat.dispose();
      rightMat.dispose();
      leftMat.dispose();
      videoStageMat.dispose();
      castShadowMat.dispose();
      flipFrontMat.dispose();
      flipBackMat.dispose();
      shadowPlaneMat.dispose();
      particleMat.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [spreads]);

  const animateTurnFrom = (
    startProgress: number,
    endProgress: number,
    prevIdx: number,
    nextIdx: number,
    fromSide: -1 | 1,
    grabV: number,
    onDone?: () => void,
  ) => {
    const pivot = flipPivotRef.current;
    const frontGeo = flipFrontGeoRef.current;
    const backGeo = flipBackGeoRef.current;
    const rightMat = rightMatRef.current;
    const leftMat = leftMatRef.current;
    const frontMat = flipFrontMatRef.current;
    const backMat = flipBackMatRef.current;
    const shadowMesh = castShadowMeshRef.current;
    const shadowMat = castShadowMatRef.current;
    const prevTex = texturesRef.current[prevIdx];
    const nextTex = texturesRef.current[nextIdx];

    if (!pivot || !frontGeo || !backGeo || !rightMat || !leftMat || !frontMat || !backMat || !prevTex || !nextTex) {
      onDone?.();
      return;
    }

    isFlippingRef.current = true;
    hoverStateRef.current.currentCurl = 0;
    hoverStateRef.current.targetCurl = 0;

    configureTurningTopology(frontGeo, backGeo, fromSide);

    if (fromSide === -1) {
      // RTL Forward: Left page lifts -> flips over spine to Right
      frontMat.map = prevTex.left;
      backMat.map = nextTex.right;
      leftMat.map = nextTex.left;
      rightMat.map = prevTex.right;
    } else {
      // RTL Backward: Right page lifts -> flips over spine to Left
      frontMat.map = prevTex.right;
      backMat.map = nextTex.left;
      rightMat.map = nextTex.right;
      leftMat.map = prevTex.left;
    }
    frontMat.needsUpdate = true;
    backMat.needsUpdate = true;
    leftMat.needsUpdate = true;
    rightMat.needsUpdate = true;

    pivot.visible = true;
    if (shadowMesh) {
      shadowMesh.scale.x = fromSide === -1 ? -1 : 1;
      shadowMesh.visible = true;
    }

    const animState = { p: startProgress };
    gsap.killTweensOf(animState);

    gsap.to(animState, {
      p: endProgress,
      duration: Math.max(0.28, 0.92 * Math.abs(endProgress - startProgress)),
      ease: "power2.inOut",
      onUpdate: () => {
        deformTurningSheet(frontGeo, backGeo, animState.p, fromSide, grabV, false);
        if (shadowMesh && shadowMat) {
          shadowMesh.scale.x = animState.p < 0.5 ? fromSide : -fromSide;
          shadowMat.opacity = 0.62 * Math.sin(Math.PI * animState.p);
        }
      },
      onComplete: () => {
        const finalIdx = endProgress >= 0.5 ? nextIdx : prevIdx;
        const settled = texturesRef.current[finalIdx];
        if (settled) {
          rightMat.map = settled.right;
          leftMat.map = settled.left;
          rightMat.needsUpdate = true;
          leftMat.needsUpdate = true;
        }
        pivot.visible = false;
        if (shadowMesh) shadowMesh.visible = false;
        isFlippingRef.current = false;
        onDone?.();
      },
    });
  };

  // GSAP flexible paper-turning animation when spreadIndex changes from external controls/clicks
  useEffect(() => {
    if (prevSpreadRef.current === spreadIndex) return;
    const prevIdx = prevSpreadRef.current;
    prevSpreadRef.current = spreadIndex;

    if (skipNextAutoFlipRef.current) {
      skipNextAutoFlipRef.current = false;
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rightMat = rightMatRef.current;
    const leftMat = leftMatRef.current;
    const nextTex = texturesRef.current[spreadIndex];
    if (prefersReduced) {
      if (rightMat && leftMat && nextTex) {
        rightMat.map = nextTex.right;
        leftMat.map = nextTex.left;
        rightMat.needsUpdate = true;
        leftMat.needsUpdate = true;
      }
      return;
    }

    const wrappedForward = spreads.length > 1 && prevIdx === spreads.length - 1 && spreadIndex === 0;
    const wrappedBackward = spreads.length > 1 && prevIdx === 0 && spreadIndex === spreads.length - 1;
    const isForward = wrappedForward ? true : wrappedBackward ? false : spreadIndex > prevIdx;
    const fromSide: -1 | 1 = isForward ? -1 : 1;

    animateTurnFrom(0, 1, prevIdx, spreadIndex, fromSide, hoverStateRef.current.grabV);
  }, [spreadIndex, spreads.length]);

  // Sync active spread's video slot, pause others, and play when hovering (if modal closed)
  useEffect(() => {
    const activeCfg = getSpreadVideoConfig(spreadIndex);
    const slots = videoSlotsRef.current;
    const activeSlot = slots[activeCfg.src];
    if (activeSlot) {
      videoElRef.current = activeSlot.video;
      videoReadyRef.current = activeSlot.ready;
      if (videoStageMatRef.current && videoStageMatRef.current.map !== activeSlot.tex) {
        videoStageMatRef.current.map = activeSlot.tex;
        videoStageMatRef.current.emissiveMap = activeSlot.tex;
        videoStageMatRef.current.needsUpdate = true;
      }
    }

    Object.entries(slots).forEach(([src, slot]) => {
      if (src !== activeCfg.src && !slot.video.paused) {
        slot.video.pause();
      }
    });

    if (isVideoModalOpen && videoElRef.current && !videoElRef.current.paused) {
      videoElRef.current.pause();
    } else if (!isVideoModalOpen && isHoveringBookRef.current && videoElRef.current?.paused) {
      void videoElRef.current.play().catch(() => undefined);
    }
  }, [spreadIndex, isVideoModalOpen]);

  // Manage fullscreen cinema modal: Escape to close, body scroll lock, sync timestamp
  useEffect(() => {
    if (!isVideoModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const mv = modalVideoRef.current;
    if (mv) {
      try {
        const inlineTime = videoElRef.current?.currentTime ?? 0;
        if (inlineTime > 0.1) mv.currentTime = inlineTime;
      } catch {
        // ignore seek error before metadata
      }
      void mv.play().catch(() => undefined);
    }

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setIsVideoModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };
  }, [isVideoModalOpen]);

  const isPointerOverBookVideo = (clientX: number, clientY: number, el: HTMLDivElement): boolean => {
    try {
      const mesh = videoStageMeshRef.current;
      const cam = cameraRef.current;
      const raycaster = raycasterRef.current;
      if (!mesh || !mesh.visible || !cam || !raycaster || isFlippingRef.current) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), cam);
      return raycaster.intersectObject(mesh, false).length > 0;
    } catch {
      return false;
    }
  };

  const openVideoModal = () => {
    videoElRef.current?.pause();
    setIsVideoModalOpen(true);
  };

  const closeVideoModal = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    setIsVideoModalOpen(false);
  };

  const requestNativeFullscreen = () => {
    const target = modalContainerRef.current ?? modalVideoRef.current;
    if (target && target.requestFullscreen && !document.fullscreenElement) {
      void target.requestFullscreen().catch(() => undefined);
    } else if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
  };

  const activeVideoCfg = getSpreadVideoConfig(spreadIndex);

  const videoModalPortal =
    isVideoModalOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={modalContainerRef}
            role="dialog"
            aria-modal="true"
            aria-label={`پخش تمام‌صفحه ${activeVideoCfg.title}`}
            onClick={(ev) => {
              if (ev.target === ev.currentTarget) closeVideoModal();
            }}
            style={{
              position: "fixed",
              inset: 0,
              width: "100vw",
              height: "100vh",
              zIndex: 9999,
              backgroundColor: "rgba(9, 12, 22, 0.96)",
              backdropFilter: "blur(14px)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "clamp(12px, 2vw, 24px)",
            }}
          >
            {/* Floating Top Cinema Bar */}
            <div
              style={{
                position: "absolute",
                top: 16,
                insetInline: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                zIndex: 2,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  background: "rgba(255, 255, 255, 0.12)",
                  backdropFilter: "blur(10px)",
                  color: "#FFFFFF",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  pointerEvents: "auto",
                }}
              >
                {activeVideoCfg.title}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, pointerEvents: "auto" }}>
                <button
                  type="button"
                  onClick={requestNativeFullscreen}
                  style={{
                    minHeight: 40,
                    padding: "8px 16px",
                    borderRadius: 999,
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    background: "rgba(255, 255, 255, 0.12)",
                    color: "#FFFFFF",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  ⤢ تمام‌صفحه
                </button>
                <button
                  type="button"
                  onClick={closeVideoModal}
                  aria-label="بستن پخش ویدیو"
                  style={{
                    minWidth: 40,
                    minHeight: 40,
                    padding: "8px 16px",
                    borderRadius: 999,
                    border: "1px solid rgba(255, 255, 255, 0.28)",
                    background: "rgba(122, 75, 96, 0.85)",
                    color: "#FFFFFF",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  ✕ بستن
                </button>
              </div>
            </div>

            {/* Full-Viewport Video Stage */}
            <video
              ref={modalVideoRef}
              src={activeVideoCfg.src}
              controls
              autoPlay
              loop
              playsInline
              onClick={(ev) => ev.stopPropagation()}
              style={{
                width: "100%",
                height: "100%",
                maxWidth: "100vw",
                maxHeight: "calc(100vh - 96px)",
                marginTop: 48,
                borderRadius: 14,
                objectFit: "contain",
                backgroundColor: "#000000",
                boxShadow: "0 28px 80px rgba(0, 0, 0, 0.6)",
              }}
            />
          </div>,
          document.body,
        )
      : null;

  const currentSpread = spreads[spreadIndex] ?? spreads[0];

  if (webglUnavailable && currentSpread) {
    return (
      <div
        onMouseEnter={() => {
          setIsHoveringBook(true);
          isHoveringBookRef.current = true;
          void videoElRef.current?.play().catch(() => undefined);
        }}
        onMouseLeave={() => {
          setIsHoveringBook(false);
          isHoveringBookRef.current = false;
          videoElRef.current?.pause();
        }}
        style={{
          width: "100%",
          minHeight: 380,
          borderRadius: 24,
          background: "linear-gradient(135deg, #172343 0%, #2C1E30 50%, #172343 100%)",
          padding: 18,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 14,
          boxShadow: "0 24px 60px rgba(23, 35, 67, 0.16)",
        }}
      >
        <article
          style={{
            background: "linear-gradient(90deg, #EDE3D3 0%, #FCF8F1 18%, #FCF8F1 100%)",
            borderRadius: 14,
            padding: 24,
            color: "#172343",
          }}
        >
          <p style={{ fontSize: "0.78rem", color: "#7A4B60", fontWeight: 700, marginBottom: 6 }}>
            {currentSpread.chapter}
          </p>
          <h3 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: 8 }}>{currentSpread.rightTitle}</h3>
          <p style={{ fontSize: "0.86rem", color: "#524136", lineHeight: 1.7 }}>{currentSpread.rightLead}</p>
        </article>
        <article
          style={{
            background: "linear-gradient(270deg, #EDE3D3 0%, #FCF8F1 18%, #FCF8F1 100%)",
            borderRadius: 14,
            padding: 24,
            color: "#172343",
          }}
        >
          <h3 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: 8 }}>{currentSpread.leftTitle}</h3>
          <p style={{ fontSize: "0.86rem", color: "#524136", lineHeight: 1.7, marginBottom: 12 }}>
            {currentSpread.leftLead}
          </p>
          <video
            ref={videoElRef}
            src={activeVideoCfg.src}
            muted
            loop
            playsInline
            onClick={openVideoModal}
            title="کلیک برای پخش تمام‌صفحه"
            style={{ width: "100%", borderRadius: 12, display: "block", cursor: "pointer" }}
          />
        </article>
        {videoModalPortal}
      </div>
    );
  }

  const startBookVideoHover = () => {
    if (!isHoveringBookRef.current) {
      isHoveringBookRef.current = true;
      setIsHoveringBook(true);
    }
    if (!isVideoModalOpen && videoElRef.current && videoElRef.current.paused) {
      void videoElRef.current.play().catch(() => undefined);
    }
  };

  const stopBookVideoHover = () => {
    isHoveringBookRef.current = false;
    setIsHoveringBook(false);
    if (videoElRef.current && !videoElRef.current.paused) {
      videoElRef.current.pause();
    }
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "clamp(400px, 80vw, 600px)",
      }}
      onPointerEnter={startBookVideoHover}
      onPointerLeave={stopBookVideoHover}
    >
      <div
        ref={videoHostRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          opacity: 0,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      />
      <div
        ref={mountRef}
        onPointerDown={(e) => {
          if (isFlippingRef.current) return;
          startedOnVideoRef.current = isPointerOverBookVideo(e.clientX, e.clientY, e.currentTarget);
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
          const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
          const side: -1 | 1 = relX < 0.5 ? -1 : 1;
          const delta = side === -1 ? 1 : -1;
          const targetIdx = (spreadIndex + delta + spreads.length) % spreads.length;
          if (spreads.length <= 1) {
            dragStateRef.current.active = false;
            return;
          }
          const grabV = clamp((0.5 - relY) * 2, -0.85, 0.85);

          dragStateRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            moved: false,
            side,
            progress: 0,
            targetIndex: targetIdx,
            grabV,
          };
        }}
        onPointerMove={(e) => {
          startBookVideoHover();
          if (!dragStateRef.current.active && !isFlippingRef.current) {
            const overVideo = isPointerOverBookVideo(e.clientX, e.clientY, e.currentTarget);
            setIsHoveringVideo((prev) => (prev === overVideo ? prev : overVideo));
          } else if (isFlippingRef.current) {
            setIsHoveringVideo(false);
          }
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
          const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
          const nx = (relX - 0.5) * 2;
          const ny = (relY - 0.5) * 2;
          targetTiltRef.current = { x: -ny, y: nx };

          const ds = dragStateRef.current;
          if (ds.active && !isFlippingRef.current) {
            const dx = e.clientX - ds.startX;
            if (Math.abs(dx) > 7) ds.moved = true;

            if (ds.moved) {
              const dragPx = ds.side === -1 ? dx : -dx;
              const prog = clamp(dragPx / Math.max(180, rect.width * 0.42), 0.01, 0.98);
              ds.progress = prog;

              const pivot = flipPivotRef.current;
              const frontGeo = flipFrontGeoRef.current;
              const backGeo = flipBackGeoRef.current;
              const frontMat = flipFrontMatRef.current;
              const backMat = flipBackMatRef.current;
              const leftMat = leftMatRef.current;
              const rightMat = rightMatRef.current;
              const curTex = texturesRef.current[spreadIndex];
              const nextTex = texturesRef.current[ds.targetIndex];
              const shadowMesh = castShadowMeshRef.current;
              const shadowMat = castShadowMatRef.current;

              if (pivot && frontGeo && backGeo && frontMat && backMat && leftMat && rightMat && curTex && nextTex) {
                configureTurningTopology(frontGeo, backGeo, ds.side);
                if (ds.side === -1) {
                  frontMat.map = curTex.left;
                  backMat.map = nextTex.right;
                  leftMat.map = nextTex.left;
                  rightMat.map = curTex.right;
                } else {
                  frontMat.map = curTex.right;
                  backMat.map = nextTex.left;
                  rightMat.map = nextTex.right;
                  leftMat.map = curTex.left;
                }
                frontMat.needsUpdate = true;
                backMat.needsUpdate = true;
                leftMat.needsUpdate = true;
                rightMat.needsUpdate = true;
                deformTurningSheet(frontGeo, backGeo, prog, ds.side, ds.grabV, false);
                pivot.visible = true;
                if (shadowMesh && shadowMat) {
                  shadowMesh.scale.x = prog < 0.5 ? ds.side : -ds.side;
                  shadowMesh.visible = true;
                  shadowMat.opacity = 0.62 * Math.sin(Math.PI * prog);
                }
              }
            }
            return;
          }

          // Tactile corner-lift hover preview when cursor nears outer left/right edges (infinite loop)
          const hv = hoverStateRef.current;
          hv.grabV = clamp((0.5 - relY) * 2, -0.82, 0.82);
          if (relX < 0.24 && spreads.length > 1) {
            hv.side = -1;
            hv.targetCurl = 0.085;
          } else if (relX > 0.76 && spreads.length > 1) {
            hv.side = 1;
            hv.targetCurl = 0.085;
          } else {
            hv.side = 0;
            hv.targetCurl = 0;
          }
        }}
        onPointerUp={(e) => {
          const ds = dragStateRef.current;
          const hitVideo =
            startedOnVideoRef.current || isPointerOverBookVideo(e.clientX, e.clientY, e.currentTarget);
          startedOnVideoRef.current = false;

          if (!ds.active) {
            if (hitVideo) {
              openVideoModal();
            }
            return;
          }
          ds.active = false;

          if (!ds.moved) {
            if (hitVideo) {
              openVideoModal();
              return;
            }
            // Regular click turn (infinite loop)
            if (!isFlippingRef.current && spreads.length > 1) {
              const rect = e.currentTarget.getBoundingClientRect();
              const isLeftHalf = e.clientX - rect.left < rect.width / 2;
              const delta = isLeftHalf ? 1 : -1;
              onTurnPage(delta);
            }
            return;
          }

          const completeTurn = ds.progress >= 0.18;
          const delta = ds.side === -1 ? 1 : -1;
          if (completeTurn) {
            skipNextAutoFlipRef.current = true;
            onTurnPage(delta);
            animateTurnFrom(ds.progress, 1, spreadIndex, ds.targetIndex, ds.side, ds.grabV);
          } else {
            animateTurnFrom(ds.progress, 0, spreadIndex, ds.targetIndex, ds.side, ds.grabV);
          }
        }}
        onPointerLeave={() => {
          setIsHoveringVideo(false);
          startedOnVideoRef.current = false;
          targetTiltRef.current = { x: 0, y: 0 };
          hoverStateRef.current.side = 0;
          hoverStateRef.current.targetCurl = 0;
          const ds = dragStateRef.current;
          if (ds.active) {
            ds.active = false;
            if (ds.moved) {
              animateTurnFrom(ds.progress, 0, spreadIndex, ds.targetIndex, ds.side, ds.grabV);
            }
          }
        }}
        title={
          isHoveringVideo
            ? "برای پخش تمام‌صفحه روی ویدیو کلیک کنید"
            : "گوشه صفحه را بکشید یا روی کتاب کلیک کنید تا ورق بخورد"
        }
        style={{
          width: "100%",
          height: isFullscreen ? "100vh" : "100%",
          cursor: isHoveringVideo ? "pointer" : "grab",
          touchAction: "pan-y",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 14,
          left: "50%",
          transform: "translateX(-50%)",
          padding: "6px 14px",
          borderRadius: 999,
          background: "rgba(23, 35, 67, 0.78)",
          backdropFilter: "blur(8px)",
          color: "#FFFFFF",
          fontSize: "0.75rem",
          fontWeight: 700,
          pointerEvents: "none",
          opacity: isHoveringBook && !isHoveringVideo ? 0 : 1,
          transition: "opacity 240ms ease",
          whiteSpace: "nowrap",
        }}
      >
        {isHoveringVideo
          ? "⤢ کلیک روی ویدیو برای پخش تمام‌صفحه"
          : "▶ برای پخش ویدیو مکانیزم، موس را روی کتاب ببرید"}
      </div>
      {videoModalPortal}
    </div>
  );
}
