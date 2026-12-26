import React from 'react';
import { GameStats } from '../types/game';
import { IT_DATA } from '../data/gameData';
import { PixelItemIcon } from './PixelItemIcon';
import { X, FlaskConical, Sparkles } from 'lucide-react';
import {
  getSalineCharges,
  getSalineStatusLabel,
  getSalineStatusTone,
} from '../utils/salineUtils';

export type CraftedItemKey =
  | 'craftedSedative'
  | 'potentBloodVial'
  | 'antidoteTonic'
  | 'frenzySuppressant'
  | 'warmHerbTea';

export interface CraftingRecipe {
  id: string;
  outputKey: CraftedItemKey;
  name: string;
  effectBadge: string;
  desc: string;
  ingredients: Array<{
    key: keyof GameStats['inventory'];
    amount: number;
  }>;
  accentClass: string;
}

export const MEDICAL_RECIPES: CraftingRecipe[] = [
  {
    id: 'craftedSedative',
    outputKey: 'craftedSedative',
    name: 'ยาระงับประสาท (Sedative)',
    effectBadge: 'สติ +25 · Insight -8',
    desc: 'กลั่นจากกลีบบุปผาดารากับน้ำเกลือทิงเจอร์ ชำระล้างเสียงกระซิบหลอนและปลอบประโลมจิตใจ',
    ingredients: [
      { key: 'lumen', amount: 1 },
      { key: 'salineTincture', amount: 1 },
    ],
    accentClass: 'border-sky-800/70 hover:border-sky-500/80',
  },
  {
    id: 'potentBloodVial',
    outputKey: 'potentBloodVial',
    name: 'ขวดเลือดเยียวยาเข้มข้น (Potent Blood Vial)',
    effectBadge: 'HP +45',
    desc: 'ผสานเลือดอสูรเข้มข้นเข้ากับสมุนไพรห้ามเลือด สมานบาดแผลฉกรรจ์ได้ในชั่วพริบตา',
    ingredients: [
      { key: 'thickBeastBlood', amount: 1 },
      { key: 'herb', amount: 1 },
    ],
    accentClass: 'border-rose-800/70 hover:border-rose-500/80',
  },
  {
    id: 'antidoteTonic',
    outputKey: 'antidoteTonic',
    name: 'ยาต้านพิษและฟื้นกำลัง (Antidote & Tonic)',
    effectBadge: 'AP +4 · HP +15',
    desc: 'สกัดจากสมุนไพรปรุงยากับน้ำเกลือบริสุทธิ์ เติมเรี่ยวแรงให้พร้อมออกสำรวจยามค่ำคืน',
    ingredients: [
      { key: 'herb', amount: 1 },
      { key: 'salineTincture', amount: 1 },
    ],
    accentClass: 'border-emerald-800/70 hover:border-emerald-500/80',
  },
  {
    id: 'frenzySuppressant',
    outputKey: 'frenzySuppressant',
    name: 'โอสถระงับความคลั่ง (Frenzy Suppressant)',
    effectBadge: 'ความคลั่ง -25 · พิษ -18 · สติ +15',
    desc: 'ตำรับสูงสุดของแพทย์ — ลดความคลั่งของนักล่าและอีกาโลหิตได้สูงมาก พร้อมดับความเร่าร้อนแห่งคำสาป',
    ingredients: [
      { key: 'nightbloomPetals', amount: 1 },
      { key: 'boneMarrowAsh', amount: 1 },
      { key: 'lumen', amount: 1 },
    ],
    accentClass: 'border-purple-700/80 hover:border-purple-400/90',
  },
  {
    id: 'boiledHerbTeaFromVial',
    outputKey: 'warmHerbTea',
    name: 'ต้มชาสมุนไพรในขวดแก้วเก่า (Boiled Herb Tea)',
    effectBadge: 'HP +18 · สติ +10 · Insight -6',
    desc: 'นำขวดแก้วเปล่าปนเปื้อนทิงเจอร์มาต้มล้างและบรรจุยาสมุนไพรเท่านั้น (ห้ามใช้บรรจุเลือดสด)',
    ingredients: [
      { key: 'usedGlassVial', amount: 1 },
      { key: 'herb', amount: 1 },
    ],
    accentClass: 'border-cyan-800/70 hover:border-cyan-500/80',
  },
];

interface MedicalCraftingModalProps {
  stats: GameStats;
  onCraft: (recipe: CraftingRecipe) => void;
  onClose: () => void;
}

export const MedicalCraftingModal: React.FC<MedicalCraftingModalProps> = ({
  stats,
  onCraft,
  onClose,
}) => {
  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#121214] border border-zinc-800 w-[95vw] max-w-2xl max-h-[85dvh] sm:max-h-[88dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        {/* Header */}
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md shrink-0 gap-2">
          <div className="flex items-center space-x-2 text-emerald-300 min-w-0">
            <FlaskConical className="w-5 h-5 shrink-0 text-emerald-400" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold tracking-wider truncate">
                โต๊ะคราฟต์โอสถของแพทย์ (Medical Crafting)
              </h2>
              <p className="text-[11px] text-zinc-400 font-sans truncate">
                นำสมุนไพรจากแปลงปลูกและวัตถุดิบที่ฝากหามาปรุงยาใช้งานจริง (0 AP)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดโต๊ะคราฟต์โอสถ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Recipes */}
        <div className="p-3 sm:p-5 space-y-3 overflow-y-auto flex-1 min-h-0">
          {(() => {
            const salineCharges = getSalineCharges(stats);
            const salineTone = getSalineStatusTone(salineCharges);
            return (
              <div
                className={`px-3 py-2 rounded border text-xs font-sans flex flex-wrap items-center justify-between gap-2 ${
                  salineTone === 'empty'
                    ? 'bg-rose-950/50 border-rose-800/70 text-rose-200'
                    : salineTone === 'low'
                    ? 'bg-rose-950/35 border-rose-700/70 text-rose-200'
                    : salineTone === 'partial'
                    ? 'bg-amber-950/35 border-amber-700/60 text-amber-200'
                    : 'bg-sky-950/40 border-sky-700/60 text-sky-200'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <PixelItemIcon itemKey="salineTincture" size={18} />
                  <strong>น้ำเกลือบริสุทธิ์และทิงเจอร์:</strong> {getSalineStatusLabel(salineCharges)}
                </span>
                {(stats.inventory.usedGlassVial || 0) > 0 && (
                  <span className="text-[11px] text-zinc-300 font-mono">
                    ขวดแก้วเปล่าปนเปื้อน: {stats.inventory.usedGlassVial} ใบ
                  </span>
                )}
              </div>
            );
          })()}

          {MEDICAL_RECIPES.map((recipe) => {
            const salineCharges = getSalineCharges(stats);
            const canCraft = recipe.ingredients.every((ing) => {
              const have =
                ing.key === 'salineTincture'
                  ? salineCharges
                  : stats.inventory[ing.key] || 0;
              return have >= ing.amount;
            });
            const ownedCount = stats.inventory[recipe.outputKey] || 0;

            return (
              <div
                key={recipe.id}
                className={`bg-zinc-900/90 border rounded-lg p-3.5 sm:p-4 transition flex flex-col gap-2.5 ${
                  canCraft ? recipe.accentClass : 'border-zinc-800/80 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-md bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                      <PixelItemIcon itemKey={recipe.outputKey} size={32} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-zinc-100">
                          {recipe.name}
                        </h3>
                        <span className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-800/90 text-amber-300 border border-zinc-700">
                          {recipe.effectBadge}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 font-sans mt-1 leading-relaxed">
                        {recipe.desc}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400 shrink-0 tabular-nums">
                    มี {ownedCount}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {recipe.ingredients.map((ing) => {
                      const isSaline = ing.key === 'salineTincture';
                      const have = isSaline
                        ? salineCharges
                        : stats.inventory[ing.key] || 0;
                      const ok = have >= ing.amount;
                      const label = IT_DATA[ing.key as keyof typeof IT_DATA]?.name || ing.key;
                      const shortName = label.split(' (')[0];
                      return (
                        <span
                          key={ing.key}
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-sans border tabular-nums ${
                            ok
                              ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-200'
                              : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                          }`}
                        >
                          <PixelItemIcon itemKey={String(ing.key)} size={16} />
                          <span>{shortName}</span>
                          <span className="font-mono font-bold">
                            {isSaline ? `${have}/${ing.amount} ครั้ง` : `${have}/${ing.amount}`}
                          </span>
                        </span>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!canCraft}
                    onClick={() => canCraft && onCraft(recipe)}
                    className={`min-h-[40px] px-4 py-1.5 rounded text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 shrink-0 ${
                      canCraft
                        ? 'bg-emerald-800 hover:bg-emerald-700 border border-emerald-500/80 text-emerald-50 cursor-pointer shadow-[0_0_14px_rgba(16,185,129,0.28)]'
                        : 'bg-zinc-950 border border-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{canCraft ? 'ปรุงโอสถ (0 AP)' : 'วัตถุดิบไม่พอ'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-zinc-900/90 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <p className="text-[11px] text-zinc-400 font-sans">
            เคล็ดลับ: ฝากหาวัตถุดิบหายากจากเมนู “[ฝากหาของจากข้างนอก]” กับนักล่าหรืออีกาโลหิตได้ทุกวัน
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
