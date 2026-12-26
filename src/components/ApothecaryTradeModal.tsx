import React, { useState } from 'react';
import { X, ShoppingBag, Coins, ArrowRightLeft, FlaskConical, Sparkles } from 'lucide-react';
import { GameStats } from '../types/game';
import { IT_DATA } from '../data/gameData';
import { PixelItemIcon } from './PixelItemIcon';
import { audioManager } from './AudioController';
import { MEDICAL_RECIPES, CraftingRecipe } from './MedicalCraftingModal';
import {
  getSalineCharges,
  getSalineStatusLabel,
  getSalineStatusTone,
} from '../utils/salineUtils';

export type InventoryItemKey = keyof GameStats['inventory'];

interface TradeCatalogEntry {
  key: InventoryItemKey;
  price: number;
  note?: string;
  category?: 'supplies' | 'ingredients';
}

export const APOTHECARY_BUY_CATALOG: TradeCatalogEntry[] = [
  { key: 'bread', price: 35, note: 'ฟื้นฟู +3 AP และ +10 HP', category: 'supplies' },
  { key: 'herb', price: 45, note: 'ฟื้นฟู +22 HP หรือใช้ทำแผลนักล่า', category: 'supplies' },
  { key: 'bloodVial', price: 65, note: 'ฟื้นฟู +35 HP และ +8 สติ', category: 'supplies' },
  { key: 'warmHerbTea', price: 75, note: 'ฟื้นฟู +18 HP, +10 สติ, -6 Insight', category: 'supplies' },
  { key: 'lumenBandage', price: 85, note: 'ฟื้นฟู +28 HP, +8 สติ', category: 'supplies' },
  { key: 'bloodSedative', price: 110, note: 'ลด Insight -14, +3 AP, +12 สติ', category: 'supplies' },
  { key: 'boneMeal', price: 40, note: 'เร่งการเติบโตของแปลงดอกไม้', category: 'supplies' },
  { key: 'lumenSeed', price: 50, note: 'เมล็ดดอกลูเมนสำหรับปลูกในสวน', category: 'supplies' },
  // วัตถุดิบปรุงยาสำหรับแพทย์ (Crafting Ingredients)
  {
    key: 'salineTincture',
    price: 55,
    note: '1 ขวด = 4 ครั้งใช้งาน · ตัวทำละลายพื้นฐานสำหรับปรุงยาและพิธีถ่ายเลือด',
    category: 'ingredients',
  },
  {
    key: 'thickBeastBlood',
    price: 90,
    note: 'วัตถุดิบสำหรับปรุงขวดเลือดเยียวยาเข้มข้น (HP +45)',
    category: 'ingredients',
  },
  {
    key: 'boneMarrowAsh',
    price: 110,
    note: 'ตัวเร่งฤทธิ์สำหรับปรุงโอสถระงับความคลั่ง',
    category: 'ingredients',
  },
  {
    key: 'nightbloomPetals',
    price: 120,
    note: 'กลีบดอกไม้หายากสำหรับปรุงโอสถระงับความคลั่ง',
    category: 'ingredients',
  },
];

export const APOTHECARY_SELL_PRICES: Partial<Record<InventoryItemKey, number>> = {
  lumen: 40,
  bloodRose: 55,
  moonFlower: 95,
  subterraneanFruit: 50,
  herb: 25,
  bread: 18,
  bloodVial: 35,
  bloodElixir: 80,
  lumenNectar: 90,
  bloodSedative: 60,
  lumenBandage: 45,
  warmHerbTea: 40,
  doctorBloodVial: 100,
  royalBloodElixir: 150,
  moonPerfume: 110,
  whetstone: 65,
  cainhurstCrest: 140,
  vermin: 70,
  bloodDregs: 120,
  boneMeal: 20,
  salineTincture: 28,
  usedGlassVial: 12,
  thickBeastBlood: 45,
  boneMarrowAsh: 55,
  nightbloomPetals: 60,
  iosefkaBloodVial: 130,
};

interface ApothecaryTradeModalProps {
  stats: GameStats;
  locationId: 'oedon_chapel' | 'iosefkas_clinic';
  initialTab?: 'buy' | 'sell' | 'craft';
  onBuyItem: (itemKey: InventoryItemKey, price: number) => void;
  onSellItem: (itemKey: InventoryItemKey, price: number) => void;
  onCraft: (recipe: CraftingRecipe) => void;
  onClose: () => void;
}

export function ApothecaryTradeModal({
  stats,
  locationId,
  initialTab = 'buy',
  onBuyItem,
  onSellItem,
  onCraft,
  onClose,
}: ApothecaryTradeModalProps) {
  const [activeTab, setActiveTab] = useState<'buy' | 'sell' | 'craft'>(initialTab);
  const bloodEchoes = stats.bloodEchoes ?? 0;
  const isClinic = locationId === 'iosefkas_clinic';
  const isImposterClinic = isClinic && (stats.day >= 7 || stats.isBloodMoon);

  const suppliesCatalog = APOTHECARY_BUY_CATALOG.filter((e) => e.category !== 'ingredients');
  const ingredientsCatalog = APOTHECARY_BUY_CATALOG.filter((e) => e.category === 'ingredients');

  const sellableKeys = (Object.keys(APOTHECARY_SELL_PRICES) as InventoryItemKey[]).filter(
    (k) => Boolean(IT_DATA[k as keyof typeof IT_DATA]) && (stats.inventory[k] || 0) > 0
  );

  const salineCharges = getSalineCharges(stats);
  const salineTone = getSalineStatusTone(salineCharges);

  const craftableCount = MEDICAL_RECIPES.filter((recipe) =>
    recipe.ingredients.every((ing) => {
      const have =
        ing.key === 'salineTincture'
          ? salineCharges
          : stats.inventory[ing.key] || 0;
      return have >= ing.amount;
    })
  ).length;

  const renderBuyCard = (entry: TradeCatalogEntry) => {
    const item = IT_DATA[entry.key as keyof typeof IT_DATA];
    if (!item) return null;
    const owned = stats.inventory[entry.key] || 0;
    const canAfford = bloodEchoes >= entry.price;
    const isIngredient = entry.category === 'ingredients';
    const isSaline = entry.key === 'salineTincture';
    return (
      <div
        key={entry.key}
        className={`bg-zinc-900/90 border rounded p-3 flex flex-col justify-between gap-2.5 ${
          isIngredient ? 'border-emerald-900/60' : 'border-zinc-800'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div className="w-10 h-10 bg-zinc-950 border border-zinc-800 rounded flex items-center justify-center shrink-0">
            <PixelItemIcon itemKey={entry.key} size={28} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-xs sm:text-sm font-semibold text-zinc-100 leading-snug">
                {item.name}
              </h3>
              <span className="text-[11px] font-mono text-zinc-400 shrink-0 tabular-nums">
                {isSaline ? `${salineCharges} ครั้ง` : `มี ${owned}`}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-sans mt-1 leading-snug">
              {entry.note || item.desc}
            </p>
            {isSaline && (
              <p
                className={`text-[11px] font-sans mt-1 leading-snug ${
                  salineTone === 'empty' || salineTone === 'low'
                    ? 'text-rose-300'
                    : salineTone === 'partial'
                    ? 'text-amber-300'
                    : 'text-sky-300'
                }`}
              >
                {getSalineStatusLabel(salineCharges)}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={!canAfford}
          onClick={() => {
            if (!canAfford) return;
            audioManager.playClick();
            onBuyItem(entry.key, entry.price);
          }}
          className={`w-full min-h-[44px] px-3 py-2 rounded text-xs font-mono font-semibold border transition flex items-center justify-between gap-2 whitespace-nowrap ${
            canAfford
              ? isIngredient
                ? 'bg-emerald-950/60 hover:bg-emerald-900/80 border-emerald-700/80 text-emerald-100 cursor-pointer'
                : 'bg-[#881337]/45 hover:bg-[#881337] border-rose-800/80 text-rose-100 cursor-pointer'
              : 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
          }`}
        >
          <span>ซื้อ 1 ชิ้น</span>
          <span className="tabular-nums text-amber-300">
            {entry.price} Echoes
          </span>
        </button>
      </div>
    );
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          audioManager.playClick();
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#121214] border border-zinc-800 w-[95vw] max-w-2xl max-h-[85dvh] sm:max-h-[88dvh] rounded-lg shadow-2xl flex flex-col text-zinc-200 overflow-hidden"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-50 bg-[#121214]/95 backdrop-blur-md border-b border-zinc-800 px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-amber-300 flex items-center gap-2 truncate">
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400 shrink-0" />
              <span className="truncate">
                {isClinic
                  ? "โต๊ะแลกเปลี่ยนและปรุงยา · Iosefka's Clinic"
                  : 'โต๊ะแลกเปลี่ยนและปรุงยา · โบสถ์โอเดียน'}
              </span>
            </h2>
            <p className="text-[11px] font-sans text-zinc-400 truncate mt-0.5">
              {isImposterClinic
                ? 'หญิงในชุดกาวน์หลังเคาน์เตอร์จ้องมองสินค้าด้วยสายตาเย็นชา... แต่ยังคงรับแลก Blood Echoes และเปิดโต๊ะปรุงยาให้ตามปกติ'
                : isClinic
                ? 'ตู้ยาของคลินิกพร้อมแบ่งปันเวชภัณฑ์ วัตถุดิบปรุงยา และโต๊ะกลั่นโอสถสำหรับแพทย์ (0 AP)'
                : 'มุมแลกเปลี่ยนเวชภัณฑ์ วัตถุดิบ และปรุงโอสถอย่างเงียบเชียบใต้แสงตะเกียงกำยานแห่งโบสถ์โอเดียน'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            aria-label="ปิดหน้าต่างโต๊ะแลกเปลี่ยนและปรุงยา"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/70 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balance & Tabs Sub-bar */}
        <div className="px-4 py-2.5 sm:px-6 bg-zinc-950/90 border-b border-zinc-800/90 flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-2 font-mono text-xs sm:text-sm tabular-nums">
            <Coins className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-zinc-400">Blood Echoes คงเหลือ:</span>
            <span className="font-bold text-amber-300">{bloodEchoes.toLocaleString()}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                setActiveTab('buy');
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded text-xs font-sans font-semibold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'buy'
                  ? 'bg-[#881337] border-rose-500 text-white'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              ซื้อของและวัตถุดิบ ({APOTHECARY_BUY_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                setActiveTab('sell');
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded text-xs font-sans font-semibold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'sell'
                  ? 'bg-amber-950/90 border-amber-500 text-amber-100'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              ขายวัตถุดิบ ({sellableKeys.length})
            </button>
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                setActiveTab('craft');
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded text-xs font-sans font-semibold border transition whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'craft'
                  ? 'bg-emerald-950/95 border-emerald-500 text-emerald-100 shadow-[0_0_12px_rgba(16,185,129,0.22)]'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-emerald-800/80'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>ปรุงโอสถ / คราฟต์ยา ({craftableCount}/{MEDICAL_RECIPES.length})</span>
            </button>
          </div>
        </div>

        {/* Content List */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0">
          {activeTab === 'buy' ? (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <h3 className="text-xs font-mono uppercase tracking-wider text-rose-300/90 border-b border-zinc-800 pb-1.5">
                  เวชภัณฑ์และเสบียง ({suppliesCatalog.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {suppliesCatalog.map(renderBuyCard)}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-emerald-900/60 pb-1.5">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>วัตถุดิบปรุงยาสำหรับแพทย์ ({ingredientsCatalog.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playClick();
                      setActiveTab('craft');
                    }}
                    className="text-[11px] font-sans text-emerald-300 hover:text-emerald-200 underline underline-offset-2 cursor-pointer"
                  >
                    ไปที่โต๊ะปรุงโอสถ ▶
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ingredientsCatalog.map(renderBuyCard)}
                </div>
              </div>
            </div>
          ) : activeTab === 'sell' ? (
            sellableKeys.length === 0 ? (
              <div className="py-12 px-4 text-center text-sm text-zinc-400 bg-zinc-950/60 border border-zinc-800 rounded space-y-2">
                <ArrowRightLeft className="w-6 h-6 text-zinc-600 mx-auto" />
                <p>ไม่มีวัตถุดิบหรือเวชภัณฑ์ส่วนเกินที่ขายได้ในกระเป๋าตอนนี้</p>
                <p className="text-xs text-zinc-500 font-sans">
                  ลองปลูกดอกไม้ เก็บสมุนไพร หรือล่าอสูรตามตรอกมืดเพื่อนำมาแลกเป็น Blood Echoes
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {sellableKeys.map((key) => {
                  const item = IT_DATA[key as keyof typeof IT_DATA];
                  const price = APOTHECARY_SELL_PRICES[key] || 20;
                  const owned = stats.inventory[key] || 0;
                  if (!item) return null;
                  return (
                    <div
                      key={key}
                      className="bg-zinc-900/90 border border-zinc-800 rounded p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="w-10 h-10 bg-zinc-950 border border-zinc-800 rounded flex items-center justify-center shrink-0">
                          <PixelItemIcon itemKey={key} size={28} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="text-xs sm:text-sm font-semibold text-zinc-100 leading-snug">
                              {item.name}
                            </h3>
                            <span className="text-[11px] font-mono text-amber-300 shrink-0 tabular-nums">
                              x{owned}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 font-sans mt-1 line-clamp-2">
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={owned <= 0}
                        onClick={() => {
                          if (owned <= 0) return;
                          audioManager.playClick();
                          onSellItem(key, price);
                        }}
                        className="w-full min-h-[44px] px-3 py-2 rounded text-xs font-mono font-semibold border transition flex items-center justify-between gap-2 whitespace-nowrap bg-amber-950/45 hover:bg-amber-900/70 border-amber-700/80 text-amber-100 cursor-pointer"
                      >
                        <span>ขาย 1 ชิ้น</span>
                        <span className="tabular-nums text-amber-300">
                          +{price} Echoes
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-zinc-400 font-sans">
                นำสมุนไพรจากแปลงปลูกและวัตถุดิบที่ซื้อหรือฝากหามาปรุงโอสถใช้งานจริงได้ทันที (0 AP)
              </p>
              <div
                className={`px-3 py-2 rounded border text-xs font-sans flex flex-wrap items-center justify-between gap-2 ${
                  salineTone === 'empty' || salineTone === 'low'
                    ? 'bg-rose-950/40 border-rose-800/70 text-rose-200'
                    : salineTone === 'partial'
                    ? 'bg-amber-950/35 border-amber-700/60 text-amber-200'
                    : 'bg-sky-950/40 border-sky-700/60 text-sky-200'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <PixelItemIcon itemKey="salineTincture" size={18} />
                  <strong>น้ำเกลือทิงเจอร์:</strong> {getSalineStatusLabel(salineCharges)}
                </span>
                {(stats.inventory.usedGlassVial || 0) > 0 && (
                  <span className="text-[11px] text-zinc-300 font-mono">
                    ขวดเปล่าปนเปื้อน: {stats.inventory.usedGlassVial} ใบ
                  </span>
                )}
              </div>
              {MEDICAL_RECIPES.map((recipe) => {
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
                      canCraft ? recipe.accentClass : 'border-zinc-800/80 opacity-85'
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
          )}
        </div>
      </div>
    </div>
  );
}
