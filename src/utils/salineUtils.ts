import { GameStats } from '../types/game';

export const SALINE_CHARGES_PER_BOTTLE = 4;

export function getSalineCharges(
  stats: Pick<GameStats, 'salineCharges' | 'inventory'>
): number {
  if (typeof stats.salineCharges === 'number' && Number.isFinite(stats.salineCharges)) {
    return Math.max(0, Math.floor(stats.salineCharges));
  }
  const bottles = stats.inventory?.salineTincture || 0;
  return Math.max(0, Math.floor(bottles) * SALINE_CHARGES_PER_BOTTLE);
}

export function getSalineBottleCount(charges: number): number {
  if (charges <= 0) return 0;
  return Math.ceil(charges / SALINE_CHARGES_PER_BOTTLE);
}

export function getActiveBottleCharges(charges: number): number {
  if (charges <= 0) return 0;
  return ((charges - 1) % SALINE_CHARGES_PER_BOTTLE) + 1;
}

export function getSalineStatusTone(
  charges: number
): 'full' | 'partial' | 'low' | 'empty' {
  if (charges <= 0) return 'empty';
  const cur = getActiveBottleCharges(charges);
  if (cur === 4) return 'full';
  if (cur === 1) return 'low';
  return 'partial';
}

export function getSalineStatusLabel(charges: number): string {
  if (charges <= 0) {
    return 'หมดแล้ว · ใช้ได้อีก 0 ครั้ง (ต้องซื้อหรือฝากหาขวดใหม่)';
  }
  const bottles = getSalineBottleCount(charges);
  const cur = getActiveBottleCharges(charges);
  if (cur === 4) {
    return `มี ${bottles} ขวด · สถานะเต็มขวด (ใช้ได้อีก ${charges} ครั้ง)`;
  }
  if (cur === 1) {
    return `มี ${bottles} ขวด · สถานะก้นขวด ใกล้หมดแล้ว! (ใช้ได้อีก ${charges} ครั้ง)`;
  }
  return `มี ${bottles} ขวด · พร่องไปบางส่วน (ใช้ได้อีก ${charges} ครั้ง)`;
}

export function consumeSalineCharges(
  prev: GameStats,
  amount = 1
): { nextStats: GameStats; bottleEmptiedCount: number } {
  const curCharges = getSalineCharges(prev);
  const consume = Math.max(0, Math.floor(amount));
  if (consume === 0 || curCharges < consume) {
    return { nextStats: prev, bottleEmptiedCount: 0 };
  }
  const nextCharges = curCharges - consume;
  const prevBottles = getSalineBottleCount(curCharges);
  const nextBottles = getSalineBottleCount(nextCharges);
  const bottleEmptiedCount = Math.max(0, prevBottles - nextBottles);

  return {
    bottleEmptiedCount,
    nextStats: {
      ...prev,
      salineCharges: nextCharges,
      inventory: {
        ...prev.inventory,
        salineTincture: nextBottles,
        ...(bottleEmptiedCount > 0
          ? { usedGlassVial: (prev.inventory.usedGlassVial || 0) + bottleEmptiedCount }
          : {}),
      },
    },
  };
}

export function addSalineBottles(prev: GameStats, bottlesToAdd: number): GameStats {
  const add = Math.max(0, Math.floor(bottlesToAdd));
  if (add === 0) return prev;
  const curCharges = getSalineCharges(prev);
  const nextCharges = curCharges + add * SALINE_CHARGES_PER_BOTTLE;
  const nextBottles = getSalineBottleCount(nextCharges);
  return {
    ...prev,
    salineCharges: nextCharges,
    inventory: {
      ...prev.inventory,
      salineTincture: nextBottles,
    },
  };
}
