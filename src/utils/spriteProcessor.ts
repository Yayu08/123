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
  MariaPose,
  DwellerPose,
  AriannaPose,
  AdellaPose,
  MariaPortraitEmotion,
  DwellerPortraitEmotion,
  AriannaPortraitEmotion,
  AdellaPortraitEmotion,
  IosefkaPose,
  IosefkaPortraitEmotion,
  ChoirPose,
  ChoirPortraitEmotion,
  WeaponId,
  GameStats,
} from '../types/game';

export const SPRITE_SHEET_PATHS = {
  hunterFull: '/assets/aistudio/hunter_full_761e0009.jpeg',
  hunterPortraits: '/assets/aistudio/_______4_0803adb5.jpeg',
  hunterPortraits10: '/assets/aistudio/10_emotion_hunter_bcf3929a.jpeg',
  hunterCloseup: '/assets/aistudio/_____a0bf0141.jpeg',
  crowFull: '/assets/aistudio/bloody_full_1ba00f63.jpeg',
  crowPortraits: '/assets/aistudio/_______eec6d7f8.jpeg',
  crowPortraits10: '/assets/aistudio/10_emotion_bloody_crown_6aedf386.jpeg',
  eileenFull: '/assets/aistudio/Elieen_full_f31792bd.jpeg',
  eileenPortraits: '/assets/aistudio/_______eileen_7ec89bd1.jpeg',
  alfredFull: '/assets/aistudio/Alfred_cd40be64.jpeg',
  alfredPortraits: '/assets/aistudio/______alfred_43c0f251.jpeg',
  alfredArdeoPortraits: '/assets/aistudio/______alfred-wheel_7d2eb607.jpeg',
  valtrFull: '/assets/aistudio/League_Oath_1938fccb.jpeg',
  valtrPortraits: '/assets/aistudio/_______valtr_fd39bbb4.jpeg',
  annaliseFull: '' as string,
  annalisePortraits: '' as string,
  mariaDualFull: '/assets/aistudio/ladymaria_full_6aeef059.jpeg',
  mariaStandingFull: '/assets/aistudio/ladymaria_full_1_1ec3ed5d.jpeg',
  mariaPortraitNormal: '/assets/aistudio/normal_f6d97e1f.jpeg',
  mariaPortraitCold: '/assets/aistudio/cold_542841d3.jpeg',
  dwellerKneelFull: '/assets/aistudio/Dweller_full_f190f96a.jpeg',
  dwellerCowerFull: '/assets/aistudio/Dweller_full_2_1aacb532.jpeg',
  dwellerEmotions: '/assets/aistudio/4_emotion_dweller_951fc586.jpeg',
  ariannaSitFull: '/assets/aistudio/Arian_sit_full_6243ca42.jpeg',
  ariannaStandFull: '/assets/aistudio/ariana_full_stand_a8231370.jpeg',
  ariannaPortraitSmile: '/assets/aistudio/Arian_emotion_smile_c5e4682a.jpeg',
  ariannaPortraitSoftsmile: '/assets/aistudio/Arian_emotion_softsmile_d1f72c53.jpeg',
  ariannaPortraitSad: '/assets/aistudio/Arian_emotion_sad_0601e101.jpeg',
  ariannaPortraitPain: '/assets/aistudio/Arian_emotion_pain_ee03ee0d.jpeg',
  adellaStandFull: '/assets/aistudio/Adella_full_1_49c78379.jpeg',
  adellaKnifeFull: '/assets/aistudio/Adella_full_2_00aced8f.jpeg',
  adellaPortraitNormal: '/assets/aistudio/Adella_emotion_normol_3748f8c7.jpeg',
  adellaPortraitNotOk: '/assets/aistudio/Adella_emotion_not_ok_b2807fc0.jpeg',
  adellaPortraitShy: '/assets/aistudio/Adella_emotion_shy_c77a8c96.jpeg',
  adellaPortraitYandere: '/assets/aistudio/Adella_emotion_yandere_51c544fe.jpeg',
  adellaPortraitYandereKnife: '/assets/aistudio/Adella_too_emotion_15a529d8.jpeg',
  iosefkaRealFull: '/assets/aistudio/iosefka_full_1_75aad039.jpeg',
  iosefkaImposterFull: '/assets/aistudio/iosefka_full_2_b143584f.jpeg',
  iosefkaPortraitNormal: '/assets/aistudio/iosefka_emotion_normol_817467e3.jpeg',
  iosefkaPortraitBeg: '/assets/aistudio/iosefka_emotion_beg_60fce91b.jpeg',
  iosefkaPortraitCold: '/assets/aistudio/iosefka_emotion_cold_774e4998.jpeg',
  iosefkaPortraitObsession: '/assets/aistudio/iosefka_emotion_obseesion_power_1ebc282b.jpeg',
  choirPortraits: '/assets/aistudio/the_choir_4_emotion_71d203e9.jpeg',
  choirStandFull: '/assets/aistudio/the_choir_stand_full4_21fe8995.jpeg',
  choirCaneFull: '/assets/aistudio/the_choir_1_weapon_full2_6886fdfb.jpeg',
  choirRosmarinusFull: '/assets/aistudio/the_choir_1_weapon_full3_336de613.jpeg',
  choirDualFull: '/assets/aistudio/the_choir_2_weapon_full1_ebb65d97.jpeg',
  choirWhipFull: '/assets/aistudio/the_choir_using_threadcane_full5_024aae3a.jpeg',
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

export interface ProcessedMariaSprites {
  seated: string;
  standing: string;
  rakuyo: string;
  portraits: Record<MariaPortraitEmotion, string>;
}

export interface ProcessedDwellerSprites {
  kneel: string;
  cower: string;
  portraits: Record<DwellerPortraitEmotion, string>;
}

export interface ProcessedAriannaSprites {
  sit: string;
  stand: string;
  portraits: Record<AriannaPortraitEmotion, string>;
}

export interface ProcessedAdellaSprites {
  stand: string;
  knife: string;
  portraits: Record<AdellaPortraitEmotion, string>;
}

export interface ProcessedIosefkaSprites {
  real: string;
  imposter: string;
  portraits: Record<IosefkaPortraitEmotion, string>;
}

export interface ProcessedChoirSprites {
  stand: string;
  cane: string;
  rosmarinus: string;
  dual: string;
  whip: string;
  portraits: Record<ChoirPortraitEmotion, string>;
}

export type ProcessedWeaponAtlas = Record<WeaponId, string>;

let hunterCachePromise: Promise<ProcessedHunterSprites> | null = null;
let crowCachePromise: Promise<ProcessedCrowSprites> | null = null;
let eileenCachePromise: Promise<ProcessedEileenSprites> | null = null;
let alfredCachePromise: Promise<ProcessedAlfredSprites> | null = null;
let valtrCachePromise: Promise<ProcessedValtrSprites> | null = null;
let annaliseCachePromise: Promise<ProcessedAnnaliseSprites | null> | null = null;
let mariaCachePromise: Promise<ProcessedMariaSprites> | null = null;
let dwellerCachePromise: Promise<ProcessedDwellerSprites> | null = null;
let ariannaCachePromise: Promise<ProcessedAriannaSprites> | null = null;
let adellaCachePromise: Promise<ProcessedAdellaSprites> | null = null;
let iosefkaCachePromise: Promise<ProcessedIosefkaSprites> | null = null;
let choirCachePromise: Promise<ProcessedChoirSprites> | null = null;
let weaponCachePromise: Promise<ProcessedWeaponAtlas> | null = null;

// Synchronous in-memory snapshots for instant 0ms first render after caching
let resolvedHunterSprites: ProcessedHunterSprites | null = null;
let resolvedCrowSprites: ProcessedCrowSprites | null = null;
let resolvedEileenSprites: ProcessedEileenSprites | null = null;
let resolvedAlfredSprites: ProcessedAlfredSprites | null = null;
let resolvedValtrSprites: ProcessedValtrSprites | null = null;
let resolvedAnnaliseSprites: ProcessedAnnaliseSprites | null = null;
let resolvedMariaSprites: ProcessedMariaSprites | null = null;
let resolvedDwellerSprites: ProcessedDwellerSprites | null = null;
let resolvedAriannaSprites: ProcessedAriannaSprites | null = null;
let resolvedAdellaSprites: ProcessedAdellaSprites | null = null;
let resolvedIosefkaSprites: ProcessedIosefkaSprites | null = null;
let resolvedChoirSprites: ProcessedChoirSprites | null = null;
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
export function getCachedMariaSprites(): ProcessedMariaSprites | null {
  return resolvedMariaSprites;
}
export function getCachedDwellerSprites(): ProcessedDwellerSprites | null {
  return resolvedDwellerSprites;
}
export function getCachedAriannaSprites(): ProcessedAriannaSprites | null {
  return resolvedAriannaSprites;
}
export function getCachedAdellaSprites(): ProcessedAdellaSprites | null {
  return resolvedAdellaSprites;
}
export function getCachedIosefkaSprites(): ProcessedIosefkaSprites | null {
  return resolvedIosefkaSprites;
}
export function getCachedChoirSprites(): ProcessedChoirSprites | null {
  return resolvedChoirSprites;
}
export function getCachedWeaponAtlas(): ProcessedWeaponAtlas | null {
  return resolvedWeaponAtlas;
}

// Canvas Transparency Cache: avoids recalculating white-background removal on repeated renders
type TransparencyMode =
  | 'global_loose'
  | 'global_strict'
  | 'preserve_whites'
  | 'preserve_enclosed_whites';
const transparencyCanvasCache = new Map<string, HTMLCanvasElement>();
const transparencyCanvasPromiseCache = new Map<string, Promise<HTMLCanvasElement>>();
const preloadedImageCache = new Map<string, Promise<void>>();

// Persistent IndexedDB cache so processed transparent cutouts survive browser refreshes
const SPRITE_IDB_NAME = 'blood_lumenflower_sprite_cache_v1';
const SPRITE_IDB_STORE = 'processed_sprites';
const SPRITE_CACHE_VERSION = 'v6';

const decodedDataUrlCache = new Map<string, HTMLImageElement>();

function warmPortraitUrlsInMemory(urls: Array<string | null | undefined>): void {
  if (typeof Image === 'undefined') return;
  for (const url of urls) {
    if (!url || decodedDataUrlCache.has(url)) continue;
    const img = new Image();
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
    decodedDataUrlCache.set(url, img);
  }
}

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
        mode === 'preserve_enclosed_whites'
          ? removeBackgroundPreservingWhites(img, true)
          : mode === 'preserve_whites'
          ? removeBackgroundPreservingWhites(img, false)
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
    return minC >= 235 && maxC - minC <= 20;
  }
  return minC >= 222 && maxC - minC <= 28;
}

/**
 * Global White/Near-White Removal:
 * Scans every pixel across the entire sprite sheet (including enclosed gaps
 * around Bloody Crow's underarms, neck, collar, and coat folds) + 2px anti-fringe cleanup.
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

  // Global scan: clear white / near-white pixels (RGB > 235 threshold)
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (isNearWhiteBg(data[p], data[p + 1], data[p + 2], strictMode)) {
      cleared[i] = 1;
      data[p + 3] = 0;
    }
  }

  // Smooth anti-aliasing edge cleanup along cleared pixels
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
      if (minC >= 195 && maxC - minC <= 26) {
        const touchesBg =
          cleared[idx - 1] || cleared[idx + 1] || cleared[idx - w] || cleared[idx + w];
        if (touchesBg) {
          if (minC >= 228) {
            data[p + 3] = 0;
            cleared[idx] = 1;
          } else {
            const alpha = Math.round(Math.max(0, Math.min(255, (235 - minC) * 6.5)));
            data[p + 3] = Math.min(data[p + 3], alpha);
          }
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Flood-fill + Smart Enclosed Cavity Removal:
 * Protects white and cream attire (Iosefka's church gown, Adella's robes, Maria's jabot)
 * while hollowing out negative spaces between arms, body, hair, weapons, and chair legs,
 * followed by anti-aliasing edge cleanup.
 */
function removeBackgroundPreservingWhites(
  img: HTMLImageElement,
  protectSmallHighlights = false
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
  const queue = new Int32Array(total);
  let qh = 0;
  let qt = 0;

  // Primary white background threshold: covers off-white/hazy border (RGB > 235)
  const isFloodWhite = (p: number) => {
    const minC = Math.min(data[p], data[p + 1], data[p + 2]);
    const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
    return minC >= 232 && maxC - minC <= 28;
  };

  // 1. Seed flood fill from all 4 borders of the image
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

  for (let i = 0; i < total; i++) {
    if (cleared[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // 2. Enclosed white cavities (between arms, body, hair locks, cane, chair back)
  // Smart detection: pure background cavities have almost zero shadow/color variance (near 100% pure neutral white),
  // whereas white clothing (Iosefka/Adella) has shading, fabric folds, skin contrast, and darker creases.
  const visited = new Uint8Array(total);
  const pocketQueue = new Int32Array(total);

  for (let i = 0; i < total; i++) {
    if (cleared[i] || visited[i]) continue;
    const p = i * 4;
    const minC = Math.min(data[p], data[p + 1], data[p + 2]);
    const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
    // Candidate pixel for enclosed white background hole
    if (minC < 235 || maxC - minC > 18) continue;

    let pqh = 0;
    let pqt = 1;
    visited[i] = 1;
    pocketQueue[0] = i;
    let shadedPixelCount = 0;

    while (pqh < pqt) {
      const idx = pocketQueue[pqh++];
      const x = idx % w;
      const y = (idx - x) / w;
      const nList = [
        x > 0 ? idx - 1 : -1,
        x < w - 1 ? idx + 1 : -1,
        y > 0 ? idx - w : -1,
        y < h - 1 ? idx + w : -1,
      ];
      for (const nIdx of nList) {
        if (nIdx >= 0 && !cleared[nIdx] && !visited[nIdx]) {
          const np = nIdx * 4;
          const nMin = Math.min(data[np], data[np + 1], data[np + 2]);
          const nMax = Math.max(data[np], data[np + 1], data[np + 2]);
          // Expand pocket while pixel is within light neutral tones
          if (nMin >= 226 && nMax - nMin <= 24) {
            visited[nIdx] = 1;
            pocketQueue[pqt++] = nIdx;
            if (nMin < 235 || nMax - nMin > 14) {
              shadedPixelCount++;
            }
          }
        }
      }
    }

    // Determine if this is an empty background hole or character attire:
    // If pocket is enclosed, has at least 12 pixels, and has very little fabric shading (less than 18% shaded pixels),
    // it is a transparent negative space between limbs/hair/weapons.
    // If it has substantial shading (fabric folds, wrinkles, skin border), keep it intact!
    const isEnclosedBgHole =
      pqt >= 12 && (!protectSmallHighlights || pqt >= 24) && shadedPixelCount / pqt < 0.22;

    if (isEnclosedBgHole) {
      for (let k = 0; k < pqt; k++) {
        const ci = pocketQueue[k];
        cleared[ci] = 1;
        data[ci * 4 + 3] = 0;
      }
    }
  }

  // 3. Smooth Anti-Aliasing Edge Cleanup along all cleared boundaries
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (cleared[idx]) continue;
        const p = idx * 4;
        const minC = Math.min(data[p], data[p + 1], data[p + 2]);
        const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
        if (minC >= 195 && maxC - minC <= 26) {
          const touchesBg =
            cleared[idx - 1] || cleared[idx + 1] || cleared[idx - w] || cleared[idx + w];
          if (touchesBg) {
            if (minC >= 228) {
              data[p + 3] = 0;
              cleared[idx] = 1;
            } else {
              const alpha = Math.round(Math.max(0, Math.min(255, (235 - minC) * 6.5)));
              data[p + 3] = Math.min(data[p + 3], alpha);
            }
          }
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

/**
 * Flood-fill background removal specifically tuned for high-res anime portrait sheets:
 * Clears exterior #FFFFFF and pure flat #FFFFFF cavities between arms/fingers
 * while preserving silver/white hair, shirt collars, sweat drops, and eye sclera.
 */
function removePortraitSheetBackground(img: HTMLImageElement): HTMLCanvasElement {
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

  const isExteriorWhite = (p: number) => {
    const minC = Math.min(data[p], data[p + 1], data[p + 2]);
    const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
    return minC >= 225 && maxC - minC <= 32;
  };

  for (let x = 0; x < w; x++) {
    const topIdx = x;
    if (!cleared[topIdx] && isExteriorWhite(topIdx * 4)) {
      cleared[topIdx] = 1;
      queue[qt++] = topIdx;
    }
    const botIdx = (h - 1) * w + x;
    if (!cleared[botIdx] && isExteriorWhite(botIdx * 4)) {
      cleared[botIdx] = 1;
      queue[qt++] = botIdx;
    }
  }
  for (let y = 1; y < h - 1; y++) {
    const leftIdx = y * w;
    if (!cleared[leftIdx] && isExteriorWhite(leftIdx * 4)) {
      cleared[leftIdx] = 1;
      queue[qt++] = leftIdx;
    }
    const rightIdx = y * w + (w - 1);
    if (!cleared[rightIdx] && isExteriorWhite(rightIdx * 4)) {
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
      if (nIdx >= 0 && !cleared[nIdx] && isExteriorWhite(nIdx * 4)) {
        cleared[nIdx] = 1;
        queue[qt++] = nIdx;
      }
    }
  }

  for (let i = 0; i < total; i++) {
    if (cleared[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Clear flat pure-white background cavities enclosed between limbs/fingers/neck
  const visited = new Uint8Array(total);
  const pocketQueue = new Int32Array(total);
  for (let i = 0; i < total; i++) {
    if (cleared[i] || visited[i]) continue;
    const p = i * 4;
    const minC = Math.min(data[p], data[p + 1], data[p + 2]);
    const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
    if (minC < 236 || maxC - minC > 16) continue;

    let pqh = 0;
    let pqt = 1;
    visited[i] = 1;
    pocketQueue[0] = i;
    let shadedCount = 0;

    while (pqh < pqt) {
      const idx = pocketQueue[pqh++];
      const x = idx % w;
      const y = (idx - x) / w;
      const nList = [
        x > 0 ? idx - 1 : -1,
        x < w - 1 ? idx + 1 : -1,
        y > 0 ? idx - w : -1,
        y < h - 1 ? idx + w : -1,
      ];
      for (const nIdx of nList) {
        if (nIdx >= 0 && !cleared[nIdx] && !visited[nIdx]) {
          const np = nIdx * 4;
          const nMin = Math.min(data[np], data[np + 1], data[np + 2]);
          const nMax = Math.max(data[np], data[np + 1], data[np + 2]);
          if (nMin >= 225 && nMax - nMin <= 22) {
            visited[nIdx] = 1;
            pocketQueue[pqt++] = nIdx;
            if (nMin < 236 || nMax - nMin > 12) {
              shadedCount++;
            }
          }
        }
      }
    }

    if (pqt >= 65 && shadedCount / pqt < 0.09) {
      for (let k = 0; k < pqt; k++) {
        const ci = pocketQueue[k];
        cleared[ci] = 1;
        data[ci * 4 + 3] = 0;
      }
    }
  }

  // Multi-pass Anti-aliasing Edge Feathering + white-fringe removal along 8-connected boundaries
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 1; y < h - 1; y++) {
      const rowOffset = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = rowOffset + x;
        if (cleared[idx]) continue;
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        if (minC < 168 || maxC - minC > 34) continue;

        const touchesBg =
          cleared[idx - 1] ||
          cleared[idx + 1] ||
          cleared[idx - w] ||
          cleared[idx + w] ||
          cleared[idx - w - 1] ||
          cleared[idx - w + 1] ||
          cleared[idx + w - 1] ||
          cleared[idx + w + 1];

        if (!touchesBg) continue;

        if (minC >= 225) {
          data[p + 3] = 0;
          cleared[idx] = 1;
        } else {
          // Smooth edge feathering & subtle white halo despill on boundary pixels
          const ratio = Math.max(0, Math.min(1, (226 - minC) / (pass === 0 ? 52 : 64)));
          const newAlpha = Math.round(data[p + 3] * ratio);
          data[p + 3] = Math.min(data[p + 3], newAlpha);
          if (newAlpha > 0 && minC > 180) {
            const darken = 0.74;
            data[p] = Math.round(r * darken);
            data[p + 1] = Math.round(g * darken);
            data[p + 2] = Math.round(b * darken);
          }
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Slices a 5x2 portrait grid into 10 uniformly scaled, bottom-aligned bust canvases
 * so head height and shoulder placement stay steady across expression swaps.
 */
async function extractPortraitGrid5x2(
  src: string,
  cols = 5,
  rows = 2
): Promise<Array<{ canvas: HTMLCanvasElement; dataUrl: string }>> {
  const img = await loadImage(src);
  const canvas = removePortraitSheetBackground(img);
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  const data = ctx.getImageData(0, 0, w, h).data;

  const xSplits: number[] = [0];
  for (let c = 1; c < cols; c++) {
    const center = Math.round((w * c) / cols);
    const radius = Math.floor(w * 0.045);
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
    const radius = Math.floor(h * 0.055);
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

  interface CellBox {
    cx0: number;
    cx1: number;
    cy0: number;
    cy1: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  }

  const cells: CellBox[] = [];
  let maxContentW = 1;
  let maxContentH = 1;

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
      if (minX <= maxX && minY <= maxY) {
        maxContentW = Math.max(maxContentW, maxX - minX + 1);
        maxContentH = Math.max(maxContentH, maxY - minY + 1);
      }
      cells.push({ cx0, cx1, cy0, cy1, minX, maxX, minY, maxY });
    }
  }

  const maxTargetH = 380;
  const scale = maxContentH > maxTargetH ? maxTargetH / maxContentH : 1;
  const padX = 8;
  const padTop = 8;
  const targetW = Math.max(120, Math.round((maxContentW + padX * 2) * scale));
  const targetH = Math.max(140, Math.round((maxContentH + padTop) * scale));

  return cells.map((cell) => {
    const out = document.createElement('canvas');
    out.width = targetW;
    out.height = targetH;
    const octx = out.getContext('2d');
    if (!octx || cell.minX > cell.maxX || cell.minY > cell.maxY) {
      return { canvas: out, dataUrl: '' };
    }
    const cw = cell.maxX - cell.minX + 1;
    const ch = cell.maxY - cell.minY + 1;
    const drawW = Math.round(cw * scale);
    const drawH = Math.round(ch * scale);

    // Anchor horizontally around cell center offset slightly only if clipped, keeping waist bottom-flush
    const cellMidX = (cell.cx0 + cell.cx1) / 2;
    const contentMidX = (cell.minX + cell.maxX) / 2;
    const shiftX = (contentMidX - cellMidX) * scale;
    const dstX = Math.max(0, Math.min(targetW - drawW, Math.round((targetW - drawW) / 2 + shiftX * 0.35)));
    const dstY = targetH - drawH;

    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(canvas, cell.minX, cell.minY, cw, ch, dstX, dstY, drawW, drawH);
    return { canvas: out, dataUrl: out.toDataURL('image/png') };
  });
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

  const idbKey = `hunter:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.hunterFull}|${SPRITE_SHEET_PATHS.hunterPortraits10}|${SPRITE_SHEET_PATHS.hunterCloseup}`;

  hunterCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedHunterSprites>(idbKey);
    if (
      cached &&
      cached.guard &&
      cached.portraits?.cold &&
      cached.portraits?.blush &&
      cached.portraits?.wounded
    ) {
      warmPortraitUrlsInMemory(Object.values(cached.portraits));
      resolvedHunterSprites = cached;
      return cached;
    }

    const [cleanFull, portrait10Cutouts] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.hunterFull, 'global_loose'),
      extractPortraitGrid5x2(SPRITE_SHEET_PATHS.hunterPortraits10, 5, 2),
    ]);

    const fullCutouts = extractConnectedComponentCanvases(cleanFull, 4);

    const guardUrl = fullCutouts[0]?.dataUrl || '';
    const combatUrl = fullCutouts[3]?.dataUrl || '';
    const coldUrl = portrait10Cutouts[0]?.dataUrl || '';
    const tiredUrl = portrait10Cutouts[1]?.dataUrl || coldUrl;
    const blushUrl = portrait10Cutouts[2]?.dataUrl || tiredUrl;
    const sighUrl = portrait10Cutouts[3]?.dataUrl || tiredUrl;
    const suspiciousUrl = portrait10Cutouts[4]?.dataUrl || coldUrl;
    const shockedUrl = portrait10Cutouts[5]?.dataUrl || coldUrl;
    const furiousUrl = portrait10Cutouts[6]?.dataUrl || suspiciousUrl;
    const jealousUrl = portrait10Cutouts[7]?.dataUrl || furiousUrl;
    const yandereUrl = portrait10Cutouts[8]?.dataUrl || jealousUrl;
    const woundedUrl = portrait10Cutouts[9]?.dataUrl || tiredUrl;

    const guardBlink = buildHunterBlinkVariantFromCanvases(
      fullCutouts[0]?.canvas,
      portrait10Cutouts[1]?.canvas
    );
    const combatBlink = buildHunterBlinkVariantFromCanvases(
      fullCutouts[3]?.canvas,
      portrait10Cutouts[1]?.canvas
    );

    const result: ProcessedHunterSprites = {
      guard: guardUrl,
      conflict: fullCutouts[1]?.dataUrl || '',
      yandere: fullCutouts[2]?.dataUrl || '',
      combat: combatUrl,
      guardBlink,
      combatBlink,
      blinkHead: tiredUrl || null,
      portraits: {
        cold: coldUrl,
        tired: tiredUrl,
        blush: blushUrl,
        sigh: sighUrl,
        suspicious: suspiciousUrl,
        shocked: shockedUrl,
        furious: furiousUrl,
        jealous: jealousUrl,
        yandere: yandereUrl,
        wounded: woundedUrl,
        gentle: tiredUrl,
        serious: suspiciousUrl,
      },
    };

    resolvedHunterSprites = result;
    warmPortraitUrlsInMemory(Object.values(result.portraits));
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return hunterCachePromise;
}

export function getCrowSprites(): Promise<ProcessedCrowSprites> {
  if (resolvedCrowSprites) return Promise.resolve(resolvedCrowSprites);
  if (crowCachePromise) return crowCachePromise;

  const idbKey = `crow:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.crowFull}|${SPRITE_SHEET_PATHS.crowPortraits10}`;

  crowCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedCrowSprites>(idbKey);
    if (
      cached &&
      cached.arrogant &&
      cached.portraits?.normal &&
      cached.portraits?.bloodlust &&
      cached.portraits?.wounded
    ) {
      warmPortraitUrlsInMemory(Object.values(cached.portraits));
      resolvedCrowSprites = cached;
      return cached;
    }

    const [cleanFull, portrait10Cutouts] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.crowFull, 'global_loose'),
      extractPortraitGrid5x2(SPRITE_SHEET_PATHS.crowPortraits10, 5, 2),
    ]);

    const fullCutouts = extractConnectedComponentSprites(cleanFull, 4);

    const normalUrl = portrait10Cutouts[0]?.dataUrl || '';
    const amusedUrl = portrait10Cutouts[1]?.dataUrl || normalUrl;
    const haughtyUrl = portrait10Cutouts[2]?.dataUrl || normalUrl;
    const inviteUrl = portrait10Cutouts[3]?.dataUrl || normalUrl;
    const disdainUrl = portrait10Cutouts[4]?.dataUrl || haughtyUrl;
    const guardedUrl = portrait10Cutouts[5]?.dataUrl || normalUrl;
    const bloodlustUrl = portrait10Cutouts[6]?.dataUrl || guardedUrl;
    const jealousUrl = portrait10Cutouts[7]?.dataUrl || haughtyUrl;
    const yandereUrl = portrait10Cutouts[8]?.dataUrl || inviteUrl;
    const woundedUrl = portrait10Cutouts[9]?.dataUrl || jealousUrl;

    const result: ProcessedCrowSprites = {
      arrogant: fullCutouts[0] || '',
      chikage: fullCutouts[1] || '',
      dash: fullCutouts[2] || '',
      // Pose 4: ชูดาบชิคาเงะเปื้อนเลือด (Climax form!)
      unmasked: fullCutouts[3] || '',
      unmaskedHead: yandereUrl || inviteUrl || null,
      portraits: {
        normal: normalUrl,
        amused: amusedUrl,
        haughty: haughtyUrl,
        invite: inviteUrl,
        disdain: disdainUrl,
        guarded: guardedUrl,
        bloodlust: bloodlustUrl,
        jealous: jealousUrl,
        yandere: yandereUrl,
        wounded: woundedUrl,
        mocking: amusedUrl,
        noble: haughtyUrl,
      },
    };

    resolvedCrowSprites = result;
    warmPortraitUrlsInMemory(Object.values(result.portraits));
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

export function getMariaSprites(): Promise<ProcessedMariaSprites> {
  if (resolvedMariaSprites) return Promise.resolve(resolvedMariaSprites);
  if (mariaCachePromise) return mariaCachePromise;

  const idbKey = `maria:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.mariaDualFull}|${SPRITE_SHEET_PATHS.mariaStandingFull}|${SPRITE_SHEET_PATHS.mariaPortraitNormal}|${SPRITE_SHEET_PATHS.mariaPortraitCold}`;

  mariaCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedMariaSprites>(idbKey);
    if (cached && cached.seated && cached.standing && cached.portraits?.calm) {
      resolvedMariaSprites = cached;
      return cached;
    }

    const [cleanDual, cleanStanding, cleanCalm, cleanSorrow] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.mariaDualFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.mariaStandingFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.mariaPortraitNormal, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.mariaPortraitCold, 'preserve_enclosed_whites'),
    ]);

    const dualPair = extractGridSprites(cleanDual, 2, 1);
    const standingCut = extractGridSprites(cleanStanding, 1, 1);
    const calmCut = extractGridSprites(cleanCalm, 1, 1);
    const sorrowCut = extractGridSprites(cleanSorrow, 1, 1);

    const seatedUrl = dualPair[0] || standingCut[0] || '';
    const rakuyoUrl = dualPair[1] || standingCut[0] || seatedUrl;
    const standingUrl = standingCut[0] || seatedUrl;
    const calmUrl = calmCut[0] || standingUrl;
    const sorrowUrl = sorrowCut[0] || calmUrl;

    const result: ProcessedMariaSprites = {
      seated: seatedUrl,
      standing: standingUrl,
      rakuyo: rakuyoUrl,
      portraits: {
        calm: calmUrl,
        sorrow: sorrowUrl,
      },
    };

    resolvedMariaSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return mariaCachePromise;
}

export function getDwellerSprites(): Promise<ProcessedDwellerSprites> {
  if (resolvedDwellerSprites) return Promise.resolve(resolvedDwellerSprites);
  if (dwellerCachePromise) return dwellerCachePromise;

  const idbKey = `dweller:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.dwellerKneelFull}|${SPRITE_SHEET_PATHS.dwellerCowerFull}|${SPRITE_SHEET_PATHS.dwellerEmotions}`;

  dwellerCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedDwellerSprites>(idbKey);
    if (cached && cached.kneel && cached.portraits?.smile) {
      resolvedDwellerSprites = cached;
      return cached;
    }

    const [cleanKneel, cleanCower, cleanEmotions] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.dwellerKneelFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.dwellerCowerFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.dwellerEmotions, 'preserve_enclosed_whites'),
    ]);

    const kneelCut = extractGridSprites(cleanKneel, 1, 1);
    const cowerCut = extractGridSprites(cleanCower, 1, 1);
    const emotionGrid = extractGridSprites(cleanEmotions, 2, 2);

    const kneelUrl = kneelCut[0] || '';
    const cowerUrl = cowerCut[0] || kneelUrl;
    const smileUrl = emotionGrid[0] || kneelUrl;

    const result: ProcessedDwellerSprites = {
      kneel: kneelUrl,
      cower: cowerUrl,
      portraits: {
        smile: smileUrl,
        cry: emotionGrid[1] || smileUrl,
        happy: emotionGrid[2] || smileUrl,
        worried: emotionGrid[3] || smileUrl,
      },
    };

    resolvedDwellerSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return dwellerCachePromise;
}

export function getAriannaSprites(): Promise<ProcessedAriannaSprites> {
  if (resolvedAriannaSprites) return Promise.resolve(resolvedAriannaSprites);
  if (ariannaCachePromise) return ariannaCachePromise;

  const idbKey = `arianna:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.ariannaSitFull}|${SPRITE_SHEET_PATHS.ariannaStandFull}|${SPRITE_SHEET_PATHS.ariannaPortraitSmile}|${SPRITE_SHEET_PATHS.ariannaPortraitSoftsmile}|${SPRITE_SHEET_PATHS.ariannaPortraitSad}|${SPRITE_SHEET_PATHS.ariannaPortraitPain}`;

  ariannaCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedAriannaSprites>(idbKey);
    if (cached && cached.sit && cached.stand && cached.portraits?.smile && cached.portraits?.pain) {
      resolvedAriannaSprites = cached;
      return cached;
    }

    const [cleanSit, cleanStand, cleanSmile, cleanSoftsmile, cleanSad, cleanPain] =
      await Promise.all([
        getTransparentCanvas(SPRITE_SHEET_PATHS.ariannaSitFull, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.ariannaStandFull, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.ariannaPortraitSmile, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.ariannaPortraitSoftsmile, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.ariannaPortraitSad, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.ariannaPortraitPain, 'preserve_enclosed_whites'),
      ]);

    const sitUrl = extractGridSprites(cleanSit, 1, 1)[0] || '';
    const standUrl = extractGridSprites(cleanStand, 1, 1)[0] || sitUrl;
    const smileUrl = extractGridSprites(cleanSmile, 1, 1)[0] || standUrl;
    const softsmileUrl = extractGridSprites(cleanSoftsmile, 1, 1)[0] || smileUrl;
    const sadUrl = extractGridSprites(cleanSad, 1, 1)[0] || smileUrl;
    const painUrl = extractGridSprites(cleanPain, 1, 1)[0] || sadUrl;

    const result: ProcessedAriannaSprites = {
      sit: sitUrl,
      stand: standUrl,
      portraits: {
        smile: smileUrl,
        softsmile: softsmileUrl,
        sad: sadUrl,
        pain: painUrl,
      },
    };

    resolvedAriannaSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return ariannaCachePromise;
}

export function getAdellaSprites(): Promise<ProcessedAdellaSprites> {
  if (resolvedAdellaSprites) return Promise.resolve(resolvedAdellaSprites);
  if (adellaCachePromise) return adellaCachePromise;

  const idbKey = `adella:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.adellaStandFull}|${SPRITE_SHEET_PATHS.adellaKnifeFull}|${SPRITE_SHEET_PATHS.adellaPortraitNormal}|${SPRITE_SHEET_PATHS.adellaPortraitNotOk}|${SPRITE_SHEET_PATHS.adellaPortraitShy}|${SPRITE_SHEET_PATHS.adellaPortraitYandere}|${SPRITE_SHEET_PATHS.adellaPortraitYandereKnife}`;

  adellaCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedAdellaSprites>(idbKey);
    if (
      cached &&
      cached.stand &&
      cached.knife &&
      cached.portraits?.normal &&
      cached.portraits?.yandere_knife
    ) {
      resolvedAdellaSprites = cached;
      return cached;
    }

    const [
      cleanStand,
      cleanKnife,
      cleanNormal,
      cleanNotOk,
      cleanShy,
      cleanYandere,
      cleanYandereKnife,
    ] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.adellaStandFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.adellaKnifeFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.adellaPortraitNormal, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.adellaPortraitNotOk, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.adellaPortraitShy, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.adellaPortraitYandere, 'preserve_enclosed_whites'),
      getTransparentCanvas(
        SPRITE_SHEET_PATHS.adellaPortraitYandereKnife,
        'preserve_enclosed_whites'
      ),
    ]);

    const standUrl = extractGridSprites(cleanStand, 1, 1)[0] || '';
    const knifeUrl = extractGridSprites(cleanKnife, 1, 1)[0] || standUrl;
    const normalUrl = extractGridSprites(cleanNormal, 1, 1)[0] || standUrl;
    const notOkUrl = extractGridSprites(cleanNotOk, 1, 1)[0] || normalUrl;
    const shyUrl = extractGridSprites(cleanShy, 1, 1)[0] || normalUrl;
    const yandereUrl = extractGridSprites(cleanYandere, 1, 1)[0] || notOkUrl;
    const yandereKnifeUrl = extractGridSprites(cleanYandereKnife, 1, 1)[0] || yandereUrl;

    const result: ProcessedAdellaSprites = {
      stand: standUrl,
      knife: knifeUrl,
      portraits: {
        normal: normalUrl,
        not_ok: notOkUrl,
        shy: shyUrl,
        yandere: yandereUrl,
        yandere_knife: yandereKnifeUrl,
      },
    };

    resolvedAdellaSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return adellaCachePromise;
}

export function getIosefkaSprites(): Promise<ProcessedIosefkaSprites> {
  if (resolvedIosefkaSprites) return Promise.resolve(resolvedIosefkaSprites);
  if (iosefkaCachePromise) return iosefkaCachePromise;

  const idbKey = `iosefka:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.iosefkaRealFull}|${SPRITE_SHEET_PATHS.iosefkaImposterFull}|${SPRITE_SHEET_PATHS.iosefkaPortraitNormal}|${SPRITE_SHEET_PATHS.iosefkaPortraitBeg}|${SPRITE_SHEET_PATHS.iosefkaPortraitCold}|${SPRITE_SHEET_PATHS.iosefkaPortraitObsession}`;

  iosefkaCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedIosefkaSprites>(idbKey);
    if (
      cached &&
      cached.real &&
      cached.imposter &&
      cached.portraits?.normal &&
      cached.portraits?.obsession
    ) {
      resolvedIosefkaSprites = cached;
      return cached;
    }

    const [cleanReal, cleanImposter, cleanNormal, cleanBeg, cleanCold, cleanObsession] =
      await Promise.all([
        getTransparentCanvas(SPRITE_SHEET_PATHS.iosefkaRealFull, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.iosefkaImposterFull, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.iosefkaPortraitNormal, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.iosefkaPortraitBeg, 'preserve_enclosed_whites'),
        getTransparentCanvas(SPRITE_SHEET_PATHS.iosefkaPortraitCold, 'preserve_enclosed_whites'),
        getTransparentCanvas(
          SPRITE_SHEET_PATHS.iosefkaPortraitObsession,
          'preserve_enclosed_whites'
        ),
      ]);

    const realUrl = extractGridSprites(cleanReal, 1, 1)[0] || '';
    const imposterUrl = extractGridSprites(cleanImposter, 1, 1)[0] || realUrl;
    const normalUrl = extractGridSprites(cleanNormal, 1, 1)[0] || realUrl;
    const begUrl = extractGridSprites(cleanBeg, 1, 1)[0] || normalUrl;
    const coldUrl = extractGridSprites(cleanCold, 1, 1)[0] || imposterUrl;
    const obsessionUrl = extractGridSprites(cleanObsession, 1, 1)[0] || coldUrl;

    const result: ProcessedIosefkaSprites = {
      real: realUrl,
      imposter: imposterUrl,
      portraits: {
        normal: normalUrl,
        beg: begUrl,
        cold: coldUrl,
        obsession: obsessionUrl,
      },
    };

    resolvedIosefkaSprites = result;
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return iosefkaCachePromise;
}

export function getChoirSprites(): Promise<ProcessedChoirSprites> {
  if (resolvedChoirSprites) return Promise.resolve(resolvedChoirSprites);
  if (choirCachePromise) return choirCachePromise;

  const idbKey = `choir:${SPRITE_CACHE_VERSION}:${SPRITE_SHEET_PATHS.choirPortraits}|${SPRITE_SHEET_PATHS.choirStandFull}|${SPRITE_SHEET_PATHS.choirCaneFull}|${SPRITE_SHEET_PATHS.choirRosmarinusFull}|${SPRITE_SHEET_PATHS.choirDualFull}|${SPRITE_SHEET_PATHS.choirWhipFull}`;

  choirCachePromise = (async () => {
    const cached = await idbGetSpriteBundle<ProcessedChoirSprites>(idbKey);
    if (
      cached &&
      cached.stand &&
      cached.cane &&
      cached.rosmarinus &&
      cached.dual &&
      cached.whip &&
      cached.portraits?.calm &&
      cached.portraits?.blush &&
      cached.portraits?.syringe &&
      cached.portraits?.smirk
    ) {
      resolvedChoirSprites = cached;
      warmPortraitUrlsInMemory([
        cached.portraits.calm,
        cached.portraits.blush,
        cached.portraits.syringe,
        cached.portraits.smirk,
      ]);
      return cached;
    }

    const [
      cleanPortraits,
      cleanStand,
      cleanCane,
      cleanRosmarinus,
      cleanDual,
      cleanWhip,
    ] = await Promise.all([
      getTransparentCanvas(SPRITE_SHEET_PATHS.choirPortraits, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.choirStandFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.choirCaneFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.choirRosmarinusFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.choirDualFull, 'preserve_enclosed_whites'),
      getTransparentCanvas(SPRITE_SHEET_PATHS.choirWhipFull, 'preserve_enclosed_whites'),
    ]);

    const portraitCells = extractGridSprites(cleanPortraits, 2, 2);
    const standUrl = extractGridSprites(cleanStand, 1, 1)[0] || '';
    const caneUrl = extractGridSprites(cleanCane, 1, 1)[0] || standUrl;
    const rosmarinusUrl = extractGridSprites(cleanRosmarinus, 1, 1)[0] || standUrl;
    const dualUrl = extractGridSprites(cleanDual, 1, 1)[0] || caneUrl;
    const whipUrl = extractGridSprites(cleanWhip, 1, 1)[0] || caneUrl;

    const calmUrl = portraitCells[0] || standUrl;
    const blushUrl = portraitCells[1] || calmUrl;
    const syringeUrl = portraitCells[2] || calmUrl;
    const smirkUrl = portraitCells[3] || calmUrl;

    const result: ProcessedChoirSprites = {
      stand: standUrl,
      cane: caneUrl,
      rosmarinus: rosmarinusUrl,
      dual: dualUrl,
      whip: whipUrl,
      portraits: {
        calm: calmUrl,
        blush: blushUrl,
        syringe: syringeUrl,
        smirk: smirkUrl,
      },
    };

    resolvedChoirSprites = result;
    warmPortraitUrlsInMemory([calmUrl, blushUrl, syringeUrl, smirkUrl]);
    void idbSetSpriteBundle(idbKey, result);
    return result;
  })();

  return choirCachePromise;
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
    await yieldDelay(50);
    await getMariaSprites().catch(() => {});
    await getDwellerSprites().catch(() => {});
    await yieldDelay(50);
    await getAriannaSprites().catch(() => {});
    await getAdellaSprites().catch(() => {});
    await getIosefkaSprites().catch(() => {});
    await getChoirSprites().catch(() => {});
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
  const cleanText = text.replace(/\(\s*💡[^)]*\)/g, '').trim();
  const isColdOrHurtfulContext =
    pose === 'conflict' ||
    /ทรัพย์สินสำคัญของศาสนจักร|ภาชนะโลหิต|ถุงเลือด|ท่าทีเย็นชา|คำพูดเย็นชา|เสียงเย็นชา|ทำแผลเอง|จัดการบาดแผล|จัดการแผลตัวเอง|ไม่สนใจ|หันหลังให้|ปัดยา|จอมปลอม|รักษาชีวิตเจ้าไว้ได้ก็พอ/.test(
      cleanText
    );

  // 1. Shocked: sudden surprise, stunned catch, disbelief
  if (/ตกใจ|เบิกตากว้าง|ชะงัก|ไม่จริง|เป็นไปไม่ได้|แทบหยุดหายใจ|หา\?!|ได้ยังไง/.test(cleanText)) {
    return 'shocked';
  }

  // 2. Yandere: red eye + bloodstained hand — direct 4th-wall gaze, or yandere pose / obsessive climax cues
  if (
    fourthWallDirectGaze ||
    pose === 'yandere' ||
    ((stats.yandereActive || stats.obsession >= 60) &&
      /เป็นของข้า|ไม่มีวันปล่อย|ขังไว้|ไม่ให้ใคร|ล่ามโซ่|คลั่ง|ครอบครอง|ตลอดไป|เลือดของเจ้า|จ้องมอง/.test(
        cleanText
      ))
  ) {
    return 'yandere';
  }

  // 3. Wounded: injured, grimacing in pain, tending his own wounds
  if (
    /บาดเจ็บ|เจ็บปวด|แผลฉกรรจ์|กัดฟัน|เลือดไหล|พิษเลือด|โซซัดโซเซ|แทบทรุด|หอบหายใจ|ทำแผลให้ข้า|อาการบาดเจ็บ/.test(
      cleanText
    )
  ) {
    return 'wounded';
  }

  // 4. Jealous: dark brow shadow — love-triangle clash or jealousy over Bloody Crow / others
  if (
    isClash ||
    /หึง|หวง|ไอ้อีกา|อีกาเคนเฮิร์สต์|ขนนกสีดำ|แอบไปหา|ชายตา|คนอื่น|ของมัน|อย่าเข้าใกล้มัน|กลิ่นของมัน|ทรยศ/.test(
      cleanText
    )
  ) {
    return 'jealous';
  }

  // 5. Furious: aggressive wrath, beast/combat stance, breaking fourth wall angrily
  if (
    pose === 'beast' ||
    pose === 'combat' ||
    /หยุดนะ!|ปิดโลกของข้า|ศัตรูหัวใจ|กรรรร|โกรธ|เดือดดาล|ฆ่า|ตาย|สังหาร|บังอาจ|อย่าได้คิด|คำราม|ตวาด/.test(
      cleanText
    )
  ) {
    return 'furious';
  }

  // 6. Blush: flustered tsundere reaction, tenderness, holding hands, flowers (never during cold/conflict/rejection scenes)
  if (
    !isColdOrHurtfulContext &&
    /เขิน|หน้าแดง|เบือนหน้าหนี|หันหน้าหนี|ไม่ต้องมายุ่ง|ไม่ได้เป็นห่วง|ข้าไม่ได้|อย่าจ้อง|พูดบ้าอะไร|ทำแผล|พันแผล|ทายา|อ่อนโยน|อบอุ่น|กุมมือ|ขอบใจ|ดอกลูเมน|ดอกไม้/.test(
      cleanText
    )
  ) {
    return 'blush';
  }

  // 7. Sigh: exasperated breath puff, helpless guilt, stammering
  if (
    /ถอนหายใจ|เฮ้อ|พูดไม่รู้เรื่อง|ดื้อด้าน|ดื้อรั้น|รำคาญ|ตามใจเจ้า|แล้วแต่เจ้า|พูดมาก|เหนื่อยใจ|ชะมัด|ปวดหัว|อึกอัก|พูดไม่ออก|ทำตัวไม่ถูก/.test(
      cleanText
    )
  ) {
    return 'sigh';
  }

  // 8. Tired: exhausted from hunting, quiet rest, soft closed eyes
  if (
    pose === 'soft' ||
    /เหนื่อยล้า|เพิ่งกลับจากการล่า|อ่อนล้า|พักผ่อน|หลับตา|ง่วง|หลับ|ห่มผ้า|ปลอดภัย/.test(
      cleanText
    )
  ) {
    return 'tired';
  }

  // 9. Suspicious: narrowed wary glance, conflict stance, avoiding eye contact, interrogating player
  if (
    pose === 'conflict' ||
    isColdOrHurtfulContext ||
    stats.guardedness >= 65 ||
    /ระแวง|สงสัย|จับตา|จ้องเขม็ง|หลบสายตา|เบือนหน้า|ซ่อนอะไร|ปิดบัง|พิรุธ|อย่าโกหก|แน่ใจหรือ|ศาสนจักร|วิปลาส/.test(
      cleanText
    )
  ) {
    return 'suspicious';
  }

  // 10. Cold: stoic default
  return 'cold';
}

export function resolveCrowPortraitEmotion(
  crowPose: CrowPose | undefined,
  text: string,
  crowAffinity: number,
  isClash = false
): CrowPortraitEmotion {
  const cleanText = text.replace(/\(\s*💡[^)]*\)/g, '').trim();

  // 1. Wounded: Chikage blood curse agony gripping chest
  if (
    /คำสาปดาบ|ชิคาเงะกัดกิน|กุมอก|กระอักเลือด|บาดเจ็บ|แผล|พิษคำสาป|ทรุด|โลหิตเดือด|ทำแผล/.test(
      cleanText
    )
  ) {
    return 'wounded';
  }

  // 2. Yandere: head tilted, bloodstained hand reaching out
  if (
    (crowPose === 'unmasked' &&
      (crowAffinity >= 70 ||
        /เป็นของข้า|ไม่ปล่อย|เอื้อมมือ|คลั่ง|เลือดของเจ้า|ตลอดไป|ไม่มีวันหนี/.test(cleanText))) ||
    /หยุดนะ!|ปิดโลกของข้า|เอียงคอ|เอื้อมมือเปื้อนเลือด|กระหายเลือดเจ้า/.test(cleanText)
  ) {
    return 'yandere';
  }

  // 3. Bloodlust: head bowed oozing killing intent
  if (
    isClash ||
    crowPose === 'dash' ||
    /รังสีสังหาร|สังหาร|ฟัน|เลือดสาด|ชิคาเงะ|คมดาบเปื้อนเลือด|ไอ้นักล่าชั้นต่ำ|สับ|บดขยี้|ล้างแค้น/.test(
      cleanText
    )
  ) {
    return 'bloodlust';
  }

  // 4. Jealous: clutching arm suppressing jealousy / guilty agitation
  if (
    /หึง|หวง|สุนัขรับใช้|นักล่าคนนั้น|เลือกมัน|กล้าดี|สายตาเจ้ามองใคร|ริษยา|อย่าไปหามัน|อึกอัก|พูดไม่ออก|กระวนกระวาย/.test(
      cleanText
    )
  ) {
    return 'jealous';
  }

  // 5. Guarded: hand gripping sword hilt alertly
  if (
    crowPose === 'chikage' ||
    /ระวัง|จับด้ามดาบ|ตื่นตัว|เสียงฝีเท้า|ใครมา|ศาสนจักร|เพชฌฆาต|อย่าขยับ|อันตราย|ไม่ไว้ใจ/.test(
      cleanText
    )
  ) {
    return 'guarded';
  }

  // 6. Invite: chivalrous beckoning gesture
  if (
    crowPose === 'unmasked' ||
    crowAffinity >= 65 ||
    /เชิญ|ผายมือ|เต้นรำ|ราชินี|บัลลังก์|เคียงข้าง|ถวาย|จับมือ|ปราสาทหิมะ|บูชา/.test(text)
  ) {
    return 'invite';
  }

  // 7. Amused: hand on helmet laughing deliriously
  if (/หึๆ|ฮ่า|หัวเราะ|น่าขัน|สนุก|บ้าคลั่ง|เย้ย|ชวนหัว|ประหลาดจริง/.test(text)) {
    return 'amused';
  }

  // 8. Disdain: chin tilted looking down coldly
  if (
    /มองเหยียด|ชั้นต่ำ|สกปรก|น่าขยะแขยง|ไร้ค่า|สมเพช|ดูถูก|หน้าซื่อใจคด|อสูร/.test(
      text
    )
  ) {
    return 'disdain';
  }

  // 9. Haughty: arms crossed noble arrogance
  if (
    crowAffinity >= 35 ||
    /เคนเฮิร์สต์|ไวล์บลัด|ขุนนาง|ตระกูล|ศักดิ์ศรี|เกียรติ|กอดอก|ถือตัว/.test(text)
  ) {
    return 'haughty';
  }

  // 10. Normal: calm aristocratic stance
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

export function resolveMariaPortraitEmotion(
  pose: MariaPose | undefined,
  text: string
): MariaPortraitEmotion {
  if (
    pose !== 'rakuyo' &&
    /ครั้งหนึ่ง|ความทรงจำ|ความบาป|คนไข้|โยนทิ้ง|บ่อน้ำ|สูญเสีย|เศร้า|คำไถ่โทษ|หันหลังให้มันตลอดกาล|เกลียดศาสตร์โลหิต/.test(
      text
    )
  ) {
    return 'sorrow';
  }
  return 'calm';
}

export function resolveDwellerPortraitEmotion(
  pose: DwellerPose | undefined,
  text: string
): DwellerPortraitEmotion {
  if (
    pose === 'cower' ||
    /ระวังข้างหลัง|บุก|ร้องไห้|กรีดร้อง|เสียชีวิต|อย่านะ|แผล|เลือดไหล|Adella|ทำร้าย|ร้องเสียงหลง/.test(
      text
    )
  ) {
    return 'cry';
  }
  if (
    /ขอบใจ|ตื้นตัน|หายกลัว|หัวเราะ|ของฝาก|ขอบคุณ|ยิ้มให้|อุ่นใจ|ปลดล็อก|ชอบมาก|ซาบซึ้ง/.test(
      text
    )
  ) {
    return 'happy';
  }
  if (
    /อันตราย|ศาสนจักร|The Choir|อัลเฟรด|ตามล่า|ไม่แน่ใจ|หวาดกลัว|เตือน|เสียงทารก|หลบหนี|ระแวง|Fugitive|ไม่นาน/.test(
      text
    )
  ) {
    return 'worried';
  }
  return 'smile';
}

export function resolveAriannaPortraitEmotion(
  _pose: AriannaPose | undefined,
  text: string
): AriannaPortraitEmotion {
  if (
    /ทรมาน|เจ็บ|ปวด|เสียงทารกร้อง|ท้อง|ครวญคราง|เหงื่อ|หายใจติดขัด|ระวังข้างหลัง|กรีดร้อง|สั่นเทา/.test(
      text
    )
  ) {
    return 'pain';
  }
  if (/เศร้า|สงสาร|ขอโทษ|เหงา|ระแวง|ริษยา|อาดูร|อันตราย|ชะตากรรม|ลำบาก/.test(text)) {
    return 'sad';
  }
  if (/ขอบคุณ|ซาบซึ้ง|มิตรภาพ|ตอบแทน|ยิ้มบาง|อ่อนโยน|ยินดี|อุ่นใจ/.test(text)) {
    return 'softsmile';
  }
  return 'smile';
}

export function resolveAdellaPortraitEmotion(
  pose: AdellaPose | undefined,
  text: string
): AdellaPortraitEmotion {
  if (
    pose === 'knife' ||
    /ฉึก|กรีดร้อง|ทั้งน้ำตา|มีด|แทง|เลือดของหมอคนนั้น|ขวดแก้ว|ต่อไปนี้มองแค่ข้า|คลั่ง/.test(
      text
    )
  ) {
    return 'yandere_knife';
  }
  if (/ริษยา|รอยยิ้มแข็งทื่อ|ยะเยือก|สั่นระริก|หญิงคนอื่น|แย่ง|ยิ้มเย็น|ขนลุก/.test(text)) {
    return 'yandere';
  }
  if (/ไม่พอใจ|จ้องมอง|หรี่ตา|หึง|ระแวง|ตำหนิ|ไม่สบอารมณ์|อย่าได้คิด/.test(text)) {
    return 'not_ok';
  }
  if (/นักล่า|แก้มแดง|เขิน|ประทับใจ|ช่วยชีวิต|อ่อนโยน|ใจดี|ขออนุญาต|เมตตา/.test(text)) {
    return 'shy';
  }
  return 'normal';
}

export function resolveIosefkaPortraitEmotion(
  pose: IosefkaPose | undefined,
  text: string
): IosefkaPortraitEmotion {
  if (
    pose === 'imposter' ||
    /The Choir|ตัวปลอม|Great One|ผู้ถูกเลือก|ตัวอย่างทดลอง|เข็มฉีดยา|บิดเกร็ง|ดวงจันทร์|หัวของข้า|เบื้องบน|เสียงจากดวงจันทร์/.test(
      text
    )
  ) {
    if (
      /ผู้ถูกเลือก|เบื้องบน|เสียงจากดวงจันทร์|หัวของข้า|บิดเกร็ง|หลอมรวม|คลั่ง|สั่นสะท้าน|เทพเจ้า|Great One/.test(
        text
      )
    ) {
      return 'obsession';
    }
    return 'cold';
  }
  if (
    /ขอร้อง|ระวัง|อันตราย|อย่าไว้ใจ|The Choir|คนไข้|ได้โปรด|ช่วยด้วย|ลำบาก|เปลี่ยนแปลง/.test(
      text
    )
  ) {
    return 'beg';
  }
  return 'normal';
}

export function isChoirInfatuated(
  stats?: Pick<GameStats, 'choirAffinity' | 'choirControl' | 'choirInsightDependence'>
): boolean {
  if (!stats) return false;
  const affinity = stats.choirAffinity ?? 0;
  const control = stats.choirControl ?? 0;
  const dependence = stats.choirInsightDependence ?? 0;
  const stage3OrHigher =
    Math.max(control, dependence) >= 50 || affinity + control + dependence >= 115;
  return stage3OrHigher || affinity >= 65 || dependence >= 65;
}

export function resolveChoirPortraitEmotion(
  pose: ChoirPose | undefined,
  text: string,
  stats?: Pick<GameStats, 'choirAffinity' | 'choirControl' | 'choirInsightDependence'>
): ChoirPortraitEmotion {
  if (isChoirInfatuated(stats)) {
    return 'blush';
  }
  const control = stats?.choirControl ?? 0;
  const dependence = stats?.choirInsightDependence ?? 0;
  const cleanText = text.replace(/\(\s*💡[^)]*\)/g, '').trim();

  if (
    /สั่นไหว|สั่นเทา|กระตุกเบาๆ|ลืมวิธีหลับตา|กลัว|ถอยหลังไปครึ่งก้าว|ยื่น|ส่งมอบ|สำเนาจดหมาย|สายตาที่มองย้อน|หวั่นไหว|เหงื่อ|Mensis|หลุดออกจากสายตา/.test(
      cleanText
    )
  ) {
    return 'blush';
  }
  if (
    /เข็ม|เจาะเลือด|หลอดแก้ว|หลอดฉีดยา|ดูดเข้าสู่|Brain Fluid|ขวดเลือด|เลือดสีคล้ำ|ข้อพับแขน|น้ำเกลือ|ผ้าก๊อซ|ตรวจแผล|ฉลากขวด/.test(
      cleanText
    )
  ) {
    return 'syringe';
  }
  if (
    pose === 'whip' ||
    control >= 45 ||
    dependence >= 45 ||
    /ระฆัง|คลื่นความถี่|แผน|หอสูง|Upper Cathedral|ไม่ปล่อย|เกราะแห่งหอสูง|สะพาน|ห้องกระจกขุ่น|คำสั่งเคลื่อนย้าย|ข้อมูลนี้ไม่สอดคล้อง|จำกัดสิทธิ์/.test(
      cleanText
    )
  ) {
    return 'smirk';
  }
  return 'calm';
}

export function resolveChoirPose(
  stats?: Pick<GameStats, 'choirAffinity' | 'choirControl' | 'choirInsightDependence'>,
  fallbackPose: ChoirPose = 'stand'
): ChoirPose {
  const control = stats?.choirControl ?? 0;
  const affinity = stats?.choirAffinity ?? 0;
  const dependence = stats?.choirInsightDependence ?? 0;
  if (control >= 50 || dependence >= 50) return 'dual';
  if (affinity >= 40) return 'rosmarinus';
  return fallbackPose;
}
