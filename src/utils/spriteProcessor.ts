import {
  HunterPose,
  CrowPose,
  EileenPose,
  AlfredPose,
  ValtrPose,
  AnnalisePose,
  HunterPortraitEmotion,
  CrowPortraitEmotion,
  EileenPortraitEmotion,
  AlfredPortraitEmotion,
  ValtrPortraitEmotion,
  AnnalisePortraitEmotion,
  WeaponId,
  GameStats,
} from '../types/game';

export const SPRITE_SHEET_PATHS = {
  hunterFull: '/assets/aistudio/hunter_full_761e0009.jpeg',
  hunterPortraits: '/assets/aistudio/_______4_0803adb5.jpeg',
  hunterCloseup: '/assets/aistudio/_____a0bf0141.jpeg',
  crowFull: '/assets/aistudio/bloody_full_1ba00f63.jpeg',
  crowPortraits: '/assets/aistudio/_______eec6d7f8.jpeg',
  eileenFull: '/assets/aistudio/Elieen_full_f31792bd.jpeg',
  eileenPortraits: '/assets/aistudio/_______eileen_7ec89bd1.jpeg',
  alfredFull: '/assets/aistudio/Alfred_cd40be64.jpeg',
  alfredPortraits: '/assets/aistudio/______alfred_43c0f251.jpeg',
  alfredArdeoPortraits: '/assets/aistudio/______alfred-wheel_7d2eb607.jpeg',
  valtrFull: '/assets/aistudio/League_Oath_1938fccb.jpeg',
  valtrPortraits: '/assets/aistudio/_______valtr_fd39bbb4.jpeg',
  annaliseFull: '' as string,
  annalisePortraits: '' as string,
  weaponAtlas: '/assets/aistudio/character_weapon_32b17165.jpeg',
} as const;

// Canonical stage height scale ratios (Eileen 165cm, Male Hunter ~180cm, Alfred 185cm, Valtr 188cm)
export const CHARACTER_HEIGHT_SCALES = {
  hunter: 1.0,
  crow: 1.01,
  eileen: 0.87,
  alfred: 1.02,
  valtr: 1.04,
} as const;

export interface ProcessedHunterSprites {
  guard: string;
  conflict: string;
  yandere: string;
  combat: string;
  guardBlink: string | null;
  combatBlink: string | null;
  blinkHead: string | null;
  portraits: Record<HunterPortraitEmotion, string>;
}

export interface ProcessedCrowSprites {
  arrogant: string;
  chikage: string;
  dash: string;
  unmasked: string; // Pose 4: ชูดาบชิคาเงะเปื้อนเลือด (Climax)
  unmaskedHead: string | null;
  portraits: Record<CrowPortraitEmotion, string>;
}

export interface ProcessedEileenSprites {
  crossed: string;
  warn: string;
  attack: string;
  wounded: string;
  portraits: Record<EileenPortraitEmotion, string>;
}

export interface ProcessedAlfredSprites {
  polite: string;
  gesture: string;
  ardeo_ready: string;
  ardeo_blood: string;
  portraits: Record<AlfredPortraitEmotion, string>;
}

export interface ProcessedValtrSprites {
  cane: string;
  salute: string;
  whirligig: string;
  blunderbuss: string;
  portraits: Record<ValtrPortraitEmotion, string>;
}

export interface ProcessedAnnaliseSprites {
  seated: string;
  beckon: string;
  chalice: string;
  wounded: string;
  portraits: Record<AnnalisePortraitEmotion, string>;
}

export type ProcessedWeaponAtlas = Record<WeaponId, string>;

let hunterCachePromise: Promise<ProcessedHunterSprites> | null = null;
let crowCachePromise: Promise<ProcessedCrowSprites> | null = null;
let eileenCachePromise: Promise<ProcessedEileenSprites> | null = null;
let alfredCachePromise: Promise<ProcessedAlfredSprites> | null = null;
let valtrCachePromise: Promise<ProcessedValtrSprites> | null = null;
let annaliseCachePromise: Promise<ProcessedAnnaliseSprites | null> | null = null;
let weaponCachePromise: Promise<ProcessedWeaponAtlas> | null = null;

// Synchronous in-memory snapshots for instant 0ms first render after caching
let resolvedHunterSprites: ProcessedHunterSprites | null = null;
let resolvedCrowSprites: ProcessedCrowSprites | null = null;
let resolvedEileenSprites: ProcessedEileenSprites | null = null;
let resolvedAlfredSprites: ProcessedAlfredSprites | null = null;
let resolvedValtrSprites: ProcessedValtrSprites | null = null;
let resolvedAnnaliseSprites: ProcessedAnnaliseSprites | null = null;
let resolvedWeaponAtlas: ProcessedWeaponAtlas | null = null;

export function getCachedHunterSprites(): ProcessedHunterSprites | null {
  return resolvedHunterSprites;
}
export function getCachedCrowSprites(): ProcessedCrowSprites | null {
  return resolvedCrowSprites;
}
export function getCachedEileenSprites(): ProcessedEileenSprites | null {
  return resolvedEileenSprites;
}
export function getCachedAlfredSprites(): ProcessedAlfredSprites | null {
  return resolvedAlfredSprites;
}
export function getCachedValtrSprites(): ProcessedValtrSprites | null {
  return resolvedValtrSprites;
}
export function getCachedAnnaliseSprites(): ProcessedAnnaliseSprites | null {
  return resolvedAnnaliseSprites;
}
export function getCachedWeaponAtlas(): ProcessedWeaponAtlas | null {
  return resolvedWeaponAtlas;
}

// Canvas Transparency Cache: avoids recalculating white-background removal on repeated renders
type TransparencyMode = 'global_loose' | 'global_strict' | 'preserve_whites';
const transparencyCanvasCache = new Map<string, HTMLCanvasElement>();
const transparencyCanvasPromiseCache = new Map<string, Promise<HTMLCanvasElement>>();
const preloadedImageCache = new Map<string, Promise<void>>();

// Persistent IndexedDB cache so processed transparent cutouts survive browser refreshes
const SPRITE_IDB_NAME = 'blood_lumenflower_sprite_cache_v1';
const SPRITE_IDB_STORE = 'processed_sprites';
const SPRITE_CACHE_VERSION = 'v2';

function openSpriteCacheDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, 1200);
    try {
      const req = indexedDB.open(SPRITE_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(SPRITE_IDB_STORE)) {
          db.createObjectStore(SPRITE_IDB_STORE);
        }
      };
      req.onsuccess = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve(req.result);
      };
      req.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      };
    } catch {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      }
    }
  });
}

async function idbGetSpriteBundle<T>(key: string): Promise<T | null> {
  const db = await openSpriteCacheDB();
  if (!db) return null;
  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, 1200);
    try {
      const tx = db.transaction(SPRITE_IDB_STORE, 'readonly');
      const store = tx.objectStore(SPRITE_IDB_STORE);
      const req = store.get(key);
      req.onsuccess = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve((req.result as T) ?? null);
      };
      req.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      };
    } catch {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      }
    }
  });
}

async function idbSetSpriteBundle<T>(key: string, value: T): Promise<void> {
  const db = await openSpriteCacheDB();
  if (!db) return;
  try {
    const tx = db.transaction(SPRITE_IDB_STORE, 'readwrite');
    tx.objectStore(SPRITE_IDB_STORE).put(value, key);
  } catch {
    // Ignore storage quota or private-mode IDB errors silently
  }
}

export function preloadImageAsset(src: string): Promise<void> {
  if (!src) return Promise.resolve();
  const cached = preloadedImageCache.get(src);
  if (cached) return cached;

  const p = new Promise<void>((resolve) => {
    const finish = (img: HTMLImageElement) => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(() => resolve());
      } else {
        resolve();
      }
    };
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finish(img);
    img.onerror = () => {
      if (src.startsWith('/assets/') && !src.startsWith('/public/')) {
        const fallback = new Image();
        fallback.crossOrigin = 'anonymous';
        fallback.onload = () => finish(fallback);
        fallback.onerror = () => resolve();
        fallback.src = '/public' + src;
      } else {
        resolve();
      }
    };
    img.src = src;
  });

  preloadedImageCache.set(src, p);
  return p;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      if (!src.startsWith('/public')) {
        const fallback = new Image();
        fallback.crossOrigin = 'anonymous';
        fallback.onload = () => resolve(fallback);
        fallback.onerror = reject;
        fallback.src = '/public' + src;
      } else {
        reject(new Error(`Failed to load sprite sheet: ${src}`));
      }
    };
    img.src = src;
  });
}

function getTransparentCanvas(
  src: string,
  mode: TransparencyMode
): Promise<HTMLCanvasElement> {
  const key = `${src}::${mode}`;
  const ready = transparencyCanvasCache.get(key);
  if (ready) return Promise.resolve(ready);

  const pending = transparencyCanvasPromiseCache.get(key);
  if (pending) return pending;

  const task = loadImage(src)
    .then((img) => {
      const clean =
        mode === 'preserve_whites'
          ? removeBackgroundPreservingWhites(img)
          : removeWhiteBackgroundToCanvas(img, mode === 'global_strict');
      transparencyCanvasCache.set(key, clean);
      return clean;
    })
    .catch((err) => {
      transparencyCanvasPromiseCache.delete(key);
      throw err;
    });

  transparencyCanvasPromiseCache.set(key, task);
  return task;
}

function isNearWhiteBg(r: number, g: number, b: number, strict = false): boolean {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  if (strict) {
    return minC >= 238 && maxC - minC <= 18;
  }
  return minC >= 224 && maxC - minC <= 26;
}

/**
 * Global White/Near-White Removal:
 * Scans every pixel across the entire sprite sheet (including enclosed gaps
 * around Bloody Crow's underarms, neck, collar, and coat folds) + 1px anti-fringe cleanup.
 */
function removeWhiteBackgroundToCanvas(
  img: HTMLImageElement,
  strictMode = false
): HTMLCanvasElement {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const total = w * h;
  const cleared = new Uint8Array(total);

  // Global scan: clear every white / near-white pixel anywhere in the image
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (isNearWhiteBg(data[p], data[p + 1], data[p + 2], strictMode)) {
      cleared[i] = 1;
      data[p + 3] = 0;
    }
  }

  // 1px fringe cleanup for light halos directly bordering cleared pixels
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (cleared[idx]) continue;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      if (minC >= 195 && maxC - minC <= 24) {
        const touchesBg =
          cleared[idx - 1] || cleared[idx + 1] || cleared[idx - w] || cleared[idx + w];
        if (touchesBg) {
          if (minC >= 214) {
            data[p + 3] = 0;
          } else {
            data[p + 3] = Math.min(data[p + 3], 90);
          }
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Flood-fill + Enclosed Pure-White Loop Removal:
 * Protects cream robes (Alfred) & white gloves (Valtr) inside outlines,
 * while removing outer white backdrops AND enclosed pure-white gaps (wheel spokes,
 * between legs/canes, between arms/blades).
 */
function removeBackgroundPreservingWhites(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const total = w * h;
  const cleared = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qh = 0;
  let qt = 0;

  const isFloodWhite = (p: number) => {
    const minC = Math.min(data[p], data[p + 1], data[p + 2]);
    const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
    return minC >= 228 && maxC - minC <= 22;
  };

  // Seed flood fill from all 4 borders
  for (let x = 0; x < w; x++) {
    const topIdx = x;
    if (!cleared[topIdx] && isFloodWhite(topIdx * 4)) {
      cleared[topIdx] = 1;
      queue[qt++] = topIdx;
    }
    const botIdx = (h - 1) * w + x;
    if (!cleared[botIdx] && isFloodWhite(botIdx * 4)) {
      cleared[botIdx] = 1;
      queue[qt++] = botIdx;
    }
  }
  for (let y = 1; y < h - 1; y++) {
    const leftIdx = y * w;
    if (!cleared[leftIdx] && isFloodWhite(leftIdx * 4)) {
      cleared[leftIdx] = 1;
      queue[qt++] = leftIdx;
    }
    const rightIdx = y * w + (w - 1);
    if (!cleared[rightIdx] && isFloodWhite(rightIdx * 4)) {
      cleared[rightIdx] = 1;
      queue[qt++] = rightIdx;
    }
  }

  while (qh < qt) {
    const idx = queue[qh++];
    const x = idx % w;
    const y = (idx - x) / w;
    const neighbors = [
      x > 0 ? idx - 1 : -1,
      x < w - 1 ? idx + 1 : -1,
      y > 0 ? idx - w : -1,
      y < h - 1 ? idx + w : -1,
    ];
    for (const nIdx of neighbors) {
      if (nIdx >= 0 && !cleared[nIdx] && isFloodWhite(nIdx * 4)) {
        cleared[nIdx] = 1;
        queue[qt++] = nIdx;
      }
    }
  }

  // Also clear pure-white interior background holes (wheel spokes, arm gaps)
  for (let i = 0; i < total; i++) {
    if (cleared[i]) {
      data[i * 4 + 3] = 0;
      continue;
    }
    const p = i * 4;
    const minC = Math.min(data[p], data[p + 1], data[p + 2]);
    const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
    if (minC >= 244 && maxC - minC <= 12) {
      cleared[i] = 1;
      data[p + 3] = 0;
    }
  }

  // 1px anti-fringe cleanup along cleared edges
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (cleared[idx]) continue;
      const p = idx * 4;
      const minC = Math.min(data[p], data[p + 1], data[p + 2]);
      const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
      if (minC >= 204 && maxC - minC <= 20) {
        const touchesBg =
          cleared[idx - 1] || cleared[idx + 1] || cleared[idx - w] || cleared[idx + w];
        if (touchesBg) {
          data[p + 3] = minC >= 224 ? 0 : Math.min(data[p + 3], 95);
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Slices a grid sprite sheet (e.g. 3x3 Weapon Atlas) cleanly by detecting
 * whitespace gutter dividers near expected boundaries, keeping paired weapons intact.
 */
function extractGridSprites(
  canvas: HTMLCanvasElement,
  cols: number,
  rows: number
): string[] {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return Array(cols * rows).fill('');

  const data = ctx.getImageData(0, 0, w, h).data;

  const xSplits: number[] = [0];
  for (let c = 1; c < cols; c++) {
    const center = Math.round((w * c) / cols);
    const radius = Math.floor(w * 0.08);
    let bestX = center;
    let minOpaque = Infinity;
    for (let x = Math.max(1, center - radius); x <= Math.min(w - 2, center + radius); x++) {
      let opaque = 0;
      for (let y = 0; y < h; y += 2) {
        if (data[(y * w + x) * 4 + 3] > 24) opaque++;
      }
      if (opaque < minOpaque) {
        minOpaque = opaque;
        bestX = x;
      }
    }
    xSplits.push(bestX);
  }
  xSplits.push(w);

  const ySplits: number[] = [0];
  for (let r = 1; r < rows; r++) {
    const center = Math.round((h * r) / rows);
    const radius = Math.floor(h * 0.08);
    let bestY = center;
    let minOpaque = Infinity;
    for (let y = Math.max(1, center - radius); y <= Math.min(h - 2, center + radius); y++) {
      let opaque = 0;
      for (let x = 0; x < w; x += 2) {
        if (data[(y * w + x) * 4 + 3] > 24) opaque++;
      }
      if (opaque < minOpaque) {
        minOpaque = opaque;
        bestY = y;
      }
    }
    ySplits.push(bestY);
  }
  ySplits.push(h);

  const results: string[] = [];
  for (let r = 0; r < rows; r++) {
    const cy0 = ySplits[r];
    const cy1 = ySplits[r + 1];
    for (let c = 0; c < cols; c++) {
      const cx0 = xSplits[c];
      const cx1 = xSplits[c + 1];
      let minX = cx1;
      let maxX = cx0;
      let minY = cy1;
      let maxY = cy0;
      for (let y = cy0; y < cy1; y++) {
        for (let x = cx0; x < cx1; x++) {
          if (data[(y * w + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (minX > maxX || minY > maxY) {
        results.push('');
        continue;
      }
      const pad = 4;
      const fx = Math.max(cx0, minX - pad);
      const fy = Math.max(cy0, minY - pad);
      const fw = Math.min(cx1 - fx, maxX - fx + 1 + pad);
      const fh = Math.min(cy1 - fy, maxY - fy + 1 + pad);

      const out = document.createElement('canvas');
      out.width = fw;
      out.height = fh;
      const octx = out.getContext('2d');
      if (!octx) {
        results.push('');
        continue;
      }
      octx.drawImage(canvas, fx, fy, fw, fh, 0, 0, fw, fh);
      results.push(out.toDataURL('image/png'));
    }
  }
  return results;
}

interface ComponentStat {
  id: number;
  area: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  sumX: number;
  sumY: number;
}

function bboxDistance(a: ComponentStat, b: ComponentStat): number {
  const dx = a.maxX < b.minX ? b.minX - a.maxX : b.maxX < a.minX ? a.minX - b.maxX : 0;
  const dy = a.maxY < b.minY ? b.minY - a.maxY : b.maxY < a.minY ? a.minY - b.maxY : 0;
  return Math.hypot(dx, dy);
}

interface ExtractedCanvasSprite {
  canvas: HTMLCanvasElement;
  dataUrl: string;
}

/**
 * Extracts strictly N characters from a transparent sprite sheet using
 * 8-connected components labeling + proximity attachment for nearby floating blood droplets/wisps.
 * Each exported canvas/PNG contains ONLY the pixels belonging to its own connected cluster,
 * preventing any stray weapon tips or fragments from adjacent poses bleeding into the frame.
 */
function extractConnectedComponentCanvases(
  canvas: HTMLCanvasElement,
  expectedCount: number
): ExtractedCanvasSprite[] {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;
  const labels = new Int32Array(total);
  const queue = new Int32Array(total);
  const comps: ComponentStat[] = [];

  let nextLabel = 1;
  for (let i = 0; i < total; i++) {
    if (labels[i] !== 0) continue;
    if (data[i * 4 + 3] <= 24) continue;

    const id = nextLabel++;
    labels[i] = id;
    let qh = 0;
    let qt = 1;
    queue[0] = i;

    let area = 0;
    let minX = w;
    let maxX = 0;
    let minY = h;
    let maxY = 0;
    let sumX = 0;
    let sumY = 0;

    while (qh < qt) {
      const idx = queue[qh++];
      const x = idx % w;
      const y = (idx - x) / w;
      area++;
      sumX += x;
      sumY += y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      for (let ny = y - 1; ny <= y + 1; ny++) {
        if (ny < 0 || ny >= h) continue;
        const rowOffset = ny * w;
        for (let nx = x - 1; nx <= x + 1; nx++) {
          if (nx < 0 || nx >= w) continue;
          const nIdx = rowOffset + nx;
          if (labels[nIdx] === 0 && data[nIdx * 4 + 3] > 24) {
            labels[nIdx] = id;
            queue[qt++] = nIdx;
          }
        }
      }
    }

    comps.push({ id, area, minX, maxX, minY, maxY, sumX, sumY });
  }

  if (comps.length === 0) {
    return [];
  }

  // Pick largest components as character anchors (sorted left-to-right by centroid X)
  const sortedByArea = [...comps].sort((a, b) => b.area - a.area);
  const anchors = sortedByArea
    .slice(0, Math.min(expectedCount, sortedByArea.length))
    .sort((a, b) => a.sumX / a.area - b.sumX / b.area);

  // Map every label to a group index (0..anchors.length-1) or -1 (discard noise/far fragments)
  const groupOfLabel = new Int8Array(nextLabel).fill(-1);
  anchors.forEach((a, gIdx) => {
    groupOfLabel[a.id] = gIdx;
  });

  // Attach nearby detached fragments (blood spray droplets, stray ponytail wisps, thin blade tips)
  for (const c of comps) {
    if (groupOfLabel[c.id] !== -1) continue;
    if (c.area < 14) continue; // Discard tiny JPEG compression specks

    let bestGroup = -1;
    let bestDist = Infinity;
    for (let g = 0; g < anchors.length; g++) {
      const dist = bboxDistance(c, anchors[g]);
      if (dist < bestDist) {
        bestDist = dist;
        bestGroup = g;
      }
    }

    // Attach if close to character silhouette or substantial piece (e.g. disconnected blade tip)
    if (bestGroup !== -1 && (bestDist <= 42 || (c.area >= 120 && bestDist <= 78))) {
      groupOfLabel[c.id] = bestGroup;
    }
  }

  // Compute tight bounding boxes per group across all attached pixels
  const groupBoxes = anchors.map(() => ({
    minX: w,
    maxX: 0,
    minY: h,
    maxY: 0,
  }));

  for (let i = 0; i < total; i++) {
    const lbl = labels[i];
    if (lbl === 0) continue;
    const g = groupOfLabel[lbl];
    if (g < 0) continue;
    const x = i % w;
    const y = (i - x) / w;
    const b = groupBoxes[g];
    if (x < b.minX) b.minX = x;
    if (x > b.maxX) b.maxX = x;
    if (y < b.minY) b.minY = y;
    if (y > b.maxY) b.maxY = y;
  }

  // Render strictly isolated pixel masks into canvases + clean PNG data URLs
  return anchors.map((_, g) => {
    const b = groupBoxes[g];
    if (b.minX > b.maxX || b.minY > b.maxY) {
      const empty = document.createElement('canvas');
      empty.width = 1;
      empty.height = 1;
      return { canvas: empty, dataUrl: '' };
    }
    const pad = 4;
    const fx = Math.max(0, b.minX - pad);
    const fy = Math.max(0, b.minY - pad);
    const fw = Math.min(w - fx, b.maxX - b.minX + 1 + pad * 2);
    const fh = Math.min(h - fy, b.maxY - b.minY + 1 + pad * 2);

    const out = document.createElement('canvas');
    out.width = fw;
    out.height = fh;
    const octx = out.getContext('2d', { willReadFrequently: true });
    if (!octx) return { canvas: out, dataUrl: '' };

    const outData = octx.createImageData(fw, fh);
    const dst = outData.data;

    for (let y = b.minY; y <= b.maxY; y++) {
      const rowOffset = y * w;
      const dy = y - fy;
      for (let x = b.minX; x <= b.maxX; x++) {
        const idx = rowOffset + x;
        const lbl = labels[idx];
        if (lbl === 0 || groupOfLabel[lbl] !== g) continue;
        const sp = idx * 4;
        const dp = (dy * fw + (x - fx)) * 4;
        dst[dp] = data[sp];
        dst[dp + 1] = data[sp + 1];
        dst[dp + 2] = data[sp + 2];
        dst[dp + 3] = data[sp + 3];
      }
    }

    octx.putImageData(outData, 0, 0);
    return { canvas: out, dataUrl: out.toDataURL('image/png') };
  });
}

function extractConnectedComponentSprites(
  canvas: HTMLCanvasElement,
  expectedCount: number
): string[] {
  const items = extractConnectedComponentCanvases(canvas, expectedCount);
  if (items.length === 0) return Array(expectedCount).fill('');
  return items.map((item) => item.dataUrl);
}

interface PixelRect {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  meanR: number;
  meanG: number;
  meanB: number;
}

function isWarmSkinPixel(r: number, g: number, b: number, a: number): boolean {
  if (a < 180) return false;
  return (
    r >= 165 &&
    r <= 248 &&
    g >= 115 &&
    g <= 205 &&
    b >= 82 &&
    b <= 178 &&
    r - g >= 14 &&
    g - b >= 12
  );
}

function detectFaceSkinBox(
  canvas: HTMLCanvasElement,
  maxYRatio: number
): PixelRect | null {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, w, h).data;
  const yLimit = Math.floor(h * maxYRatio);

  const pts: Array<[number, number, number, number, number]> = [];
  for (let y = 0; y < yLimit; y++) {
    const rowOffset = y * w;
    for (let x = 0; x < w; x++) {
      const p = (rowOffset + x) * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const a = data[p + 3];
      if (isWarmSkinPixel(r, g, b, a)) {
        pts.push([x, y, r, g, b]);
      }
    }
  }
  if (pts.length < 40) return null;

  // Use median cluster to ignore stray warm highlights on straps/cleaver blood
  const xs = pts.map((p) => p[0]).sort((a, b) => a - b);
  const ys = pts.map((p) => p[1]).sort((a, b) => a - b);
  const medX = xs[Math.floor(xs.length / 2)];
  const medY = ys[Math.floor(ys.length / 2)];
  const radiusX = Math.max(30, Math.floor(w * 0.16));
  const radiusY = Math.max(24, Math.floor(h * 0.12));

  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let count = 0;

  for (const [x, y, r, g, b] of pts) {
    if (Math.abs(x - medX) <= radiusX && Math.abs(y - medY) <= radiusY) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      sumR += r;
      sumG += g;
      sumB += b;
      count++;
    }
  }
  if (count < 30 || maxX <= minX || maxY <= minY) return null;

  return {
    minX,
    maxX,
    minY,
    maxY,
    meanR: sumR / count,
    meanG: sumG / count,
    meanB: sumB / count,
  };
}

function dataUrlToCanvas(dataUrl: string): Promise<HTMLCanvasElement | null> {
  return new Promise((resolve) => {
    if (!dataUrl) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || img.width;
      c.height = img.naturalHeight || img.height;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0);
      resolve(c);
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

/**
 * Composites ONLY the closed-eye eyelid + skin patch from Male Hunter's
 * Portrait 2 (gentle closed eyes) directly into the open-eye face cavity of
 * a standing full-body pose — keeping hat brim, hair, cloth mask, and weapons
 * 100% frozen with zero double-outlines or misalignment.
 */
function buildHunterBlinkVariantFromCanvases(
  sourceBodyCanvas: HTMLCanvasElement | undefined,
  gentleCanvas: HTMLCanvasElement | undefined
): string | null {
  if (!sourceBodyCanvas || !gentleCanvas) return null;
  if (sourceBodyCanvas.width <= 1 || gentleCanvas.width <= 1) return null;

  const bw = sourceBodyCanvas.width;
  const bh = sourceBodyCanvas.height;
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = bw;
  bodyCanvas.height = bh;
  const bCtx = bodyCanvas.getContext('2d', { willReadFrequently: true });
  const gCtx = gentleCanvas.getContext('2d', { willReadFrequently: true });
  if (!bCtx || !gCtx) return null;
  bCtx.drawImage(sourceBodyCanvas, 0, 0);

  const bodyFace = detectFaceSkinBox(bodyCanvas, 0.34);
  const gentleFace = detectFaceSkinBox(gentleCanvas, 0.72);
  if (!bodyFace || !gentleFace) return null;

  // Crop the closed-eye band from Portrait 2 (warm cheek + curved dark eyelid)
  const gCropX = Math.max(0, gentleFace.minX);
  const gCropY = Math.max(0, gentleFace.minY + Math.floor((gentleFace.maxY - gentleFace.minY) * 0.14));
  const gCropW = Math.max(1, gentleFace.maxX - gentleFace.minX + 1);
  const gCropH = Math.max(1, Math.floor((gentleFace.maxY - gentleFace.minY + 1) * 0.76));

  // Scale closed-eye patch to the full-body face cavity dimensions
  const dstX = bodyFace.minX;
  const dstY = bodyFace.minY;
  const dstW = bodyFace.maxX - bodyFace.minX + 1;
  const dstH = bodyFace.maxY - bodyFace.minY + 1;

  const patchCanvas = document.createElement('canvas');
  patchCanvas.width = dstW;
  patchCanvas.height = dstH;
  const pCtx = patchCanvas.getContext('2d', { willReadFrequently: true });
  if (!pCtx) return null;
  pCtx.imageSmoothingEnabled = false;
  pCtx.drawImage(gentleCanvas, gCropX, gCropY, gCropW, gCropH, 0, 0, dstW, dstH);

  const bImg = bCtx.getImageData(0, 0, bw, bh);
  const bd = bImg.data;
  const pd = pCtx.getImageData(0, 0, dstW, dstH).data;

  // Subtle color match so Portrait 2 skin tone blends seamlessly onto full-body cheek
  const rGain = Math.min(1.18, Math.max(0.84, bodyFace.meanR / Math.max(1, gentleFace.meanR)));
  const gGain = Math.min(1.18, Math.max(0.84, bodyFace.meanG / Math.max(1, gentleFace.meanG)));
  const bGain = Math.min(1.18, Math.max(0.84, bodyFace.meanB / Math.max(1, gentleFace.meanB)));

  // Per-row horizontal span of the visible face opening (covers sclera/iris lying between skin!)
  const rowLeft = new Int32Array(dstH).fill(-1);
  const rowRight = new Int32Array(dstH).fill(-1);

  for (let ly = 0; ly < dstH; ly++) {
    const gy = dstY + ly;
    for (let lx = 0; lx < dstW; lx++) {
      const gx = dstX + lx;
      const bp = (gy * bw + gx) * 4;
      if (isWarmSkinPixel(bd[bp], bd[bp + 1], bd[bp + 2], bd[bp + 3])) {
        if (rowLeft[ly] === -1) rowLeft[ly] = lx;
        rowRight[ly] = lx;
      }
    }
  }

  // Blend ONLY inside the face opening (never touching black mask or hat brim)
  for (let ly = 0; ly < dstH; ly++) {
    let l = rowLeft[ly];
    let r = rowRight[ly];
    if (l === -1) {
      const prevL = ly > 0 ? rowLeft[ly - 1] : -1;
      const nextL = ly < dstH - 1 ? rowLeft[ly + 1] : -1;
      if (prevL !== -1 && nextL !== -1) {
        l = Math.max(prevL, nextL);
        r = Math.min(rowRight[ly - 1], rowRight[ly + 1]);
      }
    }
    if (l === -1 || r <= l) continue;

    const gy = dstY + ly;
    for (let lx = l; lx <= r; lx++) {
      const gx = dstX + lx;
      const bp = (gy * bw + gx) * 4;
      const br = bd[bp];
      const bg = bd[bp + 1];
      const bb = bd[bp + 2];
      const ba = bd[bp + 3];
      const blum = (br * 3 + bg * 6 + bb) / 10;

      if (ba < 180 || (blum < 32 && !isWarmSkinPixel(br, bg, bb, ba))) continue;

      const pp = (ly * dstW + lx) * 4;
      const pr = Math.min(255, Math.round(pd[pp] * rGain));
      const pg = Math.min(255, Math.round(pd[pp + 1] * gGain));
      const pb = Math.min(255, Math.round(pd[pp + 2] * bGain));
      const plum = (pr * 3 + pg * 6 + pb) / 10;

      if (isWarmSkinPixel(pd[pp], pd[pp + 1], pd[pp + 2], pd[pp + 3]) || plum < 120) {
        bd[bp] = pr;
        bd[bp + 1] = pg;
        bd[bp + 2] = pb;
      }
    }
  }

  bCtx.putImageData(bImg, 0, 0);
  return bodyCanvas.toDataURL('image/png');
}

export function getHunterSprites(): Promise<ProcessedHunterSprites> {
  if (resolvedHunterSprites) return Promise.resolve(resolvedHunterSprites);
  if (hunterCachePromise) return hunterCachePromise;

  const idbKey = `hunter:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.hunterFull}|${SPRITE_SHEET_PATHS.hunterPortraits}|${SPRITE_SHEET_PATHS.hunterCloseup}`;

  hunterCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedHunterSprites>(idbKey);
    if (cached && cached.guard && cached.portraits?.cold) {
      resolvedHunterSprites = cached;
      return cached;
    }

    const [cleanFull, cleanPortraits, cleanCloseup] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.hunterFull, 'global_loose'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.hunterPortraits, 'global_strict'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.hunterCloseup, 'global_strict'),
    ]);

    const fullCutouts = extractConnectedComponentCanvases(cleanFull, 4);
    const portraitCutouts = extractConnectedComponentCanvases(cleanPortraits, 4);
    const closeupCutouts = extractConnectedComponentCanvases(cleanCloseup, 1);

    const guardUrl = fullCutouts[0]?.dataUrl || '';
    const combatUrl = fullCutouts[3]?.dataUrl || '';
    const gentlePortraitUrl = portraitCutouts[1]?.dataUrl || '';

    const guardBlink = buildHunterBlinkVariantFromCanvases(
      fullCutouts[0]?.canvas,
      portraitCutouts[1]?.canvas
    );
    const combatBlink = buildHunterBlinkVariantFromCanvases(
      fullCutouts[3]?.canvas,
      portraitCutouts[1]?.canvas
    );

    const result: ProcessedHunterSprites = {
      guard: guardUrl,
      conflict: fullCutouts[1]?.dataUrl || '',
      yandere: fullCutouts[2]?.dataUrl || '',
      combat: combatUrl,
      guardBlink,
      combatBlink,
      blinkHead: gentlePortraitUrl || null,
      portraits: {
        cold: portraitCutouts[0]?.dataUrl || closeupCutouts[0]?.dataUrl || '',
        gentle: gentlePortraitUrl || portraitCutouts[0]?.dataUrl || '',
        yandere: portraitCutouts[2]?.dataUrl || portraitCutouts[0]?.dataUrl || '',
        furious: portraitCutouts[3]?.dataUrl || portraitCutouts[0]?.dataUrl || '',
        serious: closeupCutouts[0]?.dataUrl || portraitCutouts[0]?.dataUrl || '',
      },
    };

    resolvedHunterSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return hunterCachePromise;
}

export function getCrowSprites(): Promise<ProcessedCrowSprites> {
  if (resolvedCrowSprites) return Promise.resolve(resolvedCrowSprites);
  if (crowCachePromise) return crowCachePromise;

  const idbKey = `crow:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.crowFull}|${SPRITE_SHEET_PATHS.crowPortraits}`;

  crowCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedCrowSprites>(idbKey);
    if (cached && cached.arrogant && cached.portraits?.normal) {
      resolvedCrowSprites = cached;
      return cached;
    }

    const [cleanFull, cleanPortraits] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.crowFull, 'global_loose'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.crowPortraits, 'global_strict'),
    ]);

    const fullCutouts = extractConnectedComponentSprites(cleanFull, 4);
    const portraitCutouts = extractConnectedComponentSprites(cleanPortraits, 4);

    const result: ProcessedCrowSprites = {
      arrogant: fullCutouts[0] || '',
      chikage: fullCutouts[1] || '',
      dash: fullCutouts[2] || '',
      // Pose 4: ชูดาบชิคาเงะเปื้อนเลือด (Climax form!)
      unmasked: fullCutouts[3] || '',
      unmaskedHead: portraitCutouts[3] || null,
      portraits: {
        normal: portraitCutouts[0] || '',
        mocking: portraitCutouts[1] || portraitCutouts[0] || '',
        noble: portraitCutouts[2] || portraitCutouts[0] || '',
        invite: portraitCutouts[3] || portraitCutouts[0] || '',
      },
    };

    resolvedCrowSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return crowCachePromise;
}

export function getEileenSprites(): Promise<ProcessedEileenSprites> {
  if (resolvedEileenSprites) return Promise.resolve(resolvedEileenSprites);
  if (eileenCachePromise) return eileenCachePromise;

  const idbKey = `eileen:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.eileenFull}|${SPRITE_SHEET_PATHS.eileenPortraits}`;

  eileenCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedEileenSprites>(idbKey);
    if (cached && cached.crossed && cached.portraits?.calm) {
      resolvedEileenSprites = cached;
      return cached;
    }

    const [cleanFull, cleanPortraits] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.eileenFull, 'preserve_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.eileenPortraits, 'preserve_whites'),
    ]);

    const fullCutouts = extractConnectedComponentSprites(cleanFull, 4);
    const portraitCutouts = extractConnectedComponentSprites(cleanPortraits, 4);

    const result: ProcessedEileenSprites = {
      crossed: fullCutouts[0] || '',
      warn: fullCutouts[1] || fullCutouts[0] || '',
      attack: fullCutouts[2] || fullCutouts[0] || '',
      wounded: fullCutouts[3] || fullCutouts[0] || '',
      portraits: {
        calm: portraitCutouts[0] || '',
        heart: portraitCutouts[1] || portraitCutouts[0] || '',
        advise: portraitCutouts[2] || portraitCutouts[0] || '',
        pained: portraitCutouts[3] || portraitCutouts[0] || '',
      },
    };

    resolvedEileenSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return eileenCachePromise;
}

export function getAlfredSprites(): Promise<ProcessedAlfredSprites> {
  if (resolvedAlfredSprites) return Promise.resolve(resolvedAlfredSprites);
  if (alfredCachePromise) return alfredCachePromise;

  const idbKey = `alfred:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.alfredFull}|${SPRITE_SHEET_PATHS.alfredPortraits}|${SPRITE_SHEET_PATHS.alfredArdeoPortraits}`;

  alfredCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedAlfredSprites>(idbKey);
    if (cached && cached.polite && cached.portraits?.polite) {
      resolvedAlfredSprites = cached;
      return cached;
    }

    const [cleanFull, cleanNormal, cleanArdeo] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.alfredFull, 'preserve_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.alfredPortraits, 'preserve_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.alfredArdeoPortraits, 'preserve_whites'),
    ]);

    const fullCutouts = extractConnectedComponentSprites(cleanFull, 4);
    const normalCutouts = extractConnectedComponentSprites(cleanNormal, 4);
    const ardeoCutouts = extractConnectedComponentSprites(cleanArdeo, 4);

    const result: ProcessedAlfredSprites = {
      polite: fullCutouts[0] || '',
      gesture: fullCutouts[1] || fullCutouts[0] || '',
      ardeo_ready: fullCutouts[2] || fullCutouts[0] || '',
      ardeo_blood: fullCutouts[3] || fullCutouts[2] || fullCutouts[0] || '',
      portraits: {
        polite: normalCutouts[0] || '',
        cheerful: normalCutouts[1] || normalCutouts[0] || '',
        shocked: normalCutouts[2] || normalCutouts[0] || '',
        stern: normalCutouts[3] || normalCutouts[0] || '',
        ardeo_calm: ardeoCutouts[0] || normalCutouts[0] || '',
        ardeo_salute: ardeoCutouts[1] || ardeoCutouts[0] || '',
        ardeo_wheel: ardeoCutouts[2] || ardeoCutouts[0] || '',
        ardeo_manic: ardeoCutouts[3] || ardeoCutouts[2] || ardeoCutouts[0] || '',
      },
    };

    resolvedAlfredSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return alfredCachePromise;
}

export function getValtrSprites(): Promise<ProcessedValtrSprites> {
  if (resolvedValtrSprites) return Promise.resolve(resolvedValtrSprites);
  if (valtrCachePromise) return valtrCachePromise;

  const idbKey = `valtr:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.valtrFull}|${SPRITE_SHEET_PATHS.valtrPortraits}`;

  valtrCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedValtrSprites>(idbKey);
    if (cached && cached.cane && cached.portraits?.calm) {
      resolvedValtrSprites = cached;
      return cached;
    }

    const [cleanFull, cleanPortraits] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.valtrFull, 'preserve_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.valtrPortraits, 'preserve_whites'),
    ]);

    const fullCutouts = extractConnectedComponentSprites(cleanFull, 4);
    const portraitCutouts = extractConnectedComponentSprites(cleanPortraits, 4);

    const result: ProcessedValtrSprites = {
      cane: fullCutouts[0] || '',
      salute: fullCutouts[1] || fullCutouts[0] || '',
      whirligig: fullCutouts[2] || fullCutouts[0] || '',
      blunderbuss: fullCutouts[3] || fullCutouts[2] || fullCutouts[0] || '',
      portraits: {
        calm: portraitCutouts[0] || '',
        oath: portraitCutouts[1] || portraitCutouts[0] || '',
        rally: portraitCutouts[2] || portraitCutouts[0] || '',
        grip: portraitCutouts[3] || portraitCutouts[0] || '',
      },
    };

    resolvedValtrSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return valtrCachePromise;
}

export function getAnnaliseSprites(): Promise<ProcessedAnnaliseSprites | null> {
  if (!SPRITE_SHEET_PATHS.annaliseFull || !SPRITE_SHEET_PATHS.annalisePortraits) {
    return Promise.resolve(null);
  }
  if (resolvedAnnaliseSprites) return Promise.resolve(resolvedAnnaliseSprites);
  if (annaliseCachePromise) return annaliseCachePromise;

  const idbKey = `annalise:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.annaliseFull}|${SPRITE_SHEET_PATHS.annalisePortraits}`;

  annaliseCachePromise = (async () => {
    try {
      const cached = await idbGetSpriteBundle<ProcessedAnnaliseSprites>(idbKey);
      if (cached && cached.seated && cached.portraits?.regal) {
        resolvedAnnaliseSprites = cached;
        return cached;
      }

      const [cleanFull, cleanPortraits] = await Promise.all([
        getTransparentCanvas(SPRITE_SHEET_PATHS.annaliseFull, 'preserve_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.annalisePortraits, 'preserve_whites'),
      ]);

      const fullCutouts = extractConnectedComponentSprites(cleanFull, 4);
      const portraitCutouts = extractConnectedComponentSprites(cleanPortraits, 4);

      const result: ProcessedAnnaliseSprites = {
        seated: fullCutouts[0] || '',
        beckon: fullCutouts[1] || fullCutouts[0] || '',
        chalice: fullCutouts[2] || fullCutouts[0] || '',
        wounded: fullCutouts[3] || fullCutouts[0] || '',
        portraits: {
          regal: portraitCutouts[0] || '',
          amused: portraitCutouts[1] || portraitCutouts[0] || '',
          solemn: portraitCutouts[2] || portraitCutouts[0] || '',
          wounded: portraitCutouts[3] || portraitCutouts[0] || '',
        },
      };

      resolvedAnnaliseSprites = result;
      void idbSetSpriteBundle(idbKey, result);
      return result;
    } catch {
      return null;
    }
  })();

  return annaliseCachePromise;
}

export function getWeaponAtlas(): Promise<ProcessedWeaponAtlas> {
  if (resolvedWeaponAtlas) return Promise.resolve(resolvedWeaponAtlas);
  if (weaponCachePromise) return weaponCachePromise;

  const idbKey = `weapons:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.weaponAtlas}`;

  weaponCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedWeaponAtlas>(idbKey);
    if (cached && cached.sawCleaver) {
      resolvedWeaponAtlas = cached;
      return cached;
    }

    const clean = await getTransparentCanvas(
      SPRITE_SHEET_PATHS.weaponAtlas,
      'preserve_whites'
    );
    const cells = extractGridSprites(clean, 3, 3);
    const result: ProcessedWeaponAtlas = {
      sawCleaver: cells[0] || '',
      hunterPistol: cells[1] || '',
      chikage: cells[2] || '',
      repeatingPistol: cells[3] || '',
      whirligigSaw: cells[4] || '',
      blunderbuss: cells[5] || '',
      bladesOfMercy: cells[6] || '',
      kirkhammerSword: cells[7] || '',
      logariusWheel: cells[8] || '',
    };

    resolvedWeaponAtlas = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return weaponCachePromise;
}

let corePreloadPromise: Promise<void> | null = null;

function yieldDelay(ms = 40): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/**
 * Prioritized Title-Screen Preloader:
 * 1. Immediately loads & caches the underground cell background + Male Hunter sprites first
 *    so starting a game shows the scene instantaneously without CPU contention.
 * 2. Sequentially warms up Bloody Crow, nearby location backgrounds, weapon atlas,
 *    and supporting characters in the background.
 */
export function preloadCoreGameAssets(
  secondaryBackgroundUrls: string[] = [],
  priorityBackgroundUrl?: string
): Promise<void> {
  if (priorityBackgroundUrl) {
    void preloadImageAsset(priorityBackgroundUrl);
  }
  if (corePreloadPromise) return corePreloadPromise;

  corePreloadPromise = (async () => {
    // Priority 1: Main character (Male Hunter) + starting cell background
    await Promise.allSettled([
      preloadImageAsset('/assets/aistudio/cell_99edead7.png'),
      getHunterSprites(),
    ]);

    // Priority 2: Secondary lead (Bloody Crow) + nearby exterior backgrounds
    await yieldDelay(30);
    for (const url of secondaryBackgroundUrls) {
      if (url) void preloadImageAsset(url);
    }
    await getCrowSprites().catch(() => {});

    // Priority 3: Weapon atlas & supporting NPCs staggered to keep UI silky smooth
    await yieldDelay(50);
    await getWeaponAtlas().catch(() => {});
    await yieldDelay(50);
    await getEileenSprites().catch(() => {});
    await yieldDelay(50);
    await getAlfredSprites().catch(() => {});
    await yieldDelay(50);
    await getValtrSprites().catch(() => {});
    await getAnnaliseSprites().catch(() => {});
  })();

  return corePreloadPromise;
}

export function resolveHunterSpriteKey(
  pose: HunterPose
): keyof Pick<ProcessedHunterSprites, 'guard' | 'conflict' | 'yandere' | 'combat'> {
  if (pose === 'combat' || pose === 'beast') return 'combat';
  if (pose === 'yandere') return 'yandere';
  if (pose === 'conflict' || pose === 'soft') return 'conflict';
  return 'guard';
}

export function resolveCrowSpriteKey(
  crowAffinity: number,
  crowGuardedness: number,
  overridePose?: CrowPose
): keyof Pick<ProcessedCrowSprites, 'arrogant' | 'chikage' | 'dash' | 'unmasked'> {
  if (overridePose) return overridePose;
  if (crowAffinity > 75 && crowGuardedness < 25) return 'unmasked';
  if (crowGuardedness <= 50) return 'chikage';
  return 'arrogant';
}

export function resolveEileenPortraitEmotion(
  pose: EileenPose | undefined,
  text: string
): EileenPortraitEmotion {
  if (pose === 'wounded') return 'pained';
  if (pose === 'warn' || pose === 'attack' || /ระวัง|คำสาป|อีกาโลหิต|คลั่ง|เตือน/.test(text)) {
    return 'advise';
  }
  if (/ใจดี|พัก|สงบ|หลานสาว|ดูแล|เมตตา|คำสาบาน|ขอบใจ/.test(text)) return 'heart';
  return 'calm';
}

export function resolveAlfredPortraitEmotion(
  pose: AlfredPose | undefined,
  text: string,
  isGoldArdeo: boolean
): AlfredPortraitEmotion {
  if (isGoldArdeo || pose === 'ardeo_ready' || pose === 'ardeo_blood') {
    if (pose === 'ardeo_blood' || /ไวล์บลัด|สมควรตาย|บดขยี้|โลหิตโสโครก|เคนเฮิร์สต์|สับ/.test(text)) {
      return 'ardeo_manic';
    }
    if (pose === 'ardeo_ready' || /กงล้อ|โลการิอุส|พิพากษา/.test(text)) return 'ardeo_wheel';
    if (/อาจารย์|ลอการิอุส|สาบาน|เพชฌฆาต/.test(text)) return 'ardeo_salute';
    return 'ardeo_calm';
  }
  if (/จริงหรือ|ไม่อยากเชื่อ|ตกใจ|อีกา/.test(text)) return 'shocked';
  if (/คนบาป|ปีศาจ|เคนเฮิร์สต์|ชำระล้าง|ระวัง/.test(text)) return 'stern';
  if (/ยินดี|สหาย|อบอุ่น|รอยยิ้ม|ช่วยเหลือ/.test(text)) return 'cheerful';
  return 'polite';
}

export function resolveValtrPortraitEmotion(
  pose: ValtrPose | undefined,
  text: string
): ValtrPortraitEmotion {
  if (pose === 'whirligig' || pose === 'blunderbuss' || /บดขยี้|อสูร|สับ|ยิง|ถอยไป/.test(text)) {
    return 'rally';
  }
  if (/หนอนชอนไช|เวอร์มิน|ปวดหัว|หมวกเหล็ก|มืดมิด/.test(text)) return 'grip';
  if (pose === 'salute' || /สมาพันธ์|The League|สาบาน|สหาย/.test(text)) return 'oath';
  return 'calm';
}

export function resolveHunterPortraitEmotion(
  pose: HunterPose,
  text: string,
  stats: Pick<GameStats, 'yandereActive' | 'obsession' | 'guardedness' | 'intimacy'>,
  fourthWallDirectGaze: boolean,
  isClash = false
): HunterPortraitEmotion {
  // Shocked / Furious priority when catching player closing tab or snatching rival's blood vial
  if (/หยุดนะ!|ปิดโลกของข้า|ศัตรูหัวใจ|ไอ้อีกา/.test(text)) {
    return 'furious';
  }

  // Pose 3 (ยันเดเระตาแดง): strictly requires bond >= 60, obsession >= 60, or direct 4th-wall gaze.
  // Never trigger merely because dialogue mentions "เลือด"!
  if (fourthWallDirectGaze || stats.intimacy >= 60 || stats.obsession >= 60) {
    return 'yandere';
  }

  // Pose 4 (โกรธจัดเงาทาบตา): love-triangle jealousy clash with Bloody Crow, combat/beast, or high guardedness
  if (
    isClash ||
    pose === 'beast' ||
    pose === 'combat' ||
    stats.guardedness >= 70 ||
    /อีกา|หึง|เคนเฮิร์สต์|ทรยศ|กรรรร|ฆ่า|ตาย|ศาสนจักร|วิปลาส|บุก|บังอาจ|อย่าได้คิด/.test(text)
  ) {
    return 'furious';
  }

  // Pose 2 (หลับตาอ่อนโยน / เขินปากแข็ง): tending wounds, tsundere stubborn lines, or soft/conflict bonding
  if (
    pose === 'soft' ||
    pose === 'conflict' ||
    /ทำแผล|พันแผล|ทายา|รักษาแผล|แผลของข้า|ผ้าพันแผล|ไม่ต้องมายุ่ง|อย่ามายุ่ง|ไม่ได้เป็นห่วง|ข้าไม่ได้|รำคาญ|ตามใจเจ้า|แล้วแต่เจ้า|พูดมาก|หันหน้าหนี|เบือนหน้า|ขอบใจ|อ่อนโยน|พักผ่อน|ห่มผ้า|อบอุ่น|ปลอดภัย|เหนื่อย|ดอกไม้/.test(
      text
    )
  ) {
    return 'gentle';
  }

  // Pose 1 (เย็นชา): default, aloof, distant, or guarded
  return 'cold';
}

export function resolveCrowPortraitEmotion(
  crowPose: CrowPose | undefined,
  text: string,
  crowAffinity: number
): CrowPortraitEmotion {
  if (/หยุดนะ!|ปิดโลกของข้า|ไอ้นักล่าชั้นต่ำ/.test(text)) {
    return 'mocking';
  }
  if (
    crowPose === 'unmasked' ||
    crowAffinity >= 75 ||
    /ราชินี|บัลลังก์|ก้าว|เชิญ|เต้นรำ|ถวาย|เคียงข้าง|พระเจ้า|บูชา/.test(text)
  ) {
    return 'invite';
  }
  if (
    crowPose === 'chikage' ||
    /หึ|เย้ย|น่าขัน|หมอน้อย|ขโมย|กล้ามาก|หน้ากาก|คำสาป/.test(text)
  ) {
    return 'mocking';
  }
  if (
    crowPose === 'dash' ||
    crowAffinity >= 35 ||
    /เคนเฮิร์สต์|ขุนนาง|ไวล์บลัด|ศักดิ์ศรี|โลหิต|เกียรติ/.test(text)
  ) {
    return 'noble';
  }
  return 'normal';
}

export function resolveAnnalisePortraitEmotion(
  pose: AnnalisePose | undefined,
  text: string
): AnnalisePortraitEmotion {
  if (
    pose === 'wounded' ||
    /บาดเจ็บ|อาบเลือด|โลหิตกระเซ็น|บดขยี้|หัวเราะเย้ย|กงล้อ|Gold Ardeo/.test(text)
  ) {
    return 'wounded';
  }
  if (pose === 'chalice' || /คำสาบาน|ภาคี Vilebloods|พรโลหิต|Blood Dregs|คุกเข่า/.test(text)) {
    return 'solemn';
  }
  if (pose === 'beckon' || /น่าสนใจ|หึงหวง|อีกาโลหิต|เจ้าหมอ|หึๆ|น่าขัน/.test(text)) {
    return 'amused';
  }
  return 'regal';
}
