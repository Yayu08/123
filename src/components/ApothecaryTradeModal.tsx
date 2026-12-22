import React, { useState } from 'react';
import { X, ShoppingBag, Coins, ArrowRightLeft } from 'lucide-react';
import { GameStats } from '../types/game';
import { IT_DATA } from '../data/gameData';
import { PixelItemIcon } from './PixelItemIcon';
import { audioManager } from './AudioController';

export type InventoryItemKey = keyof GameStats['inventory'];

interface TradeCatalogEntry {
  key: InventoryItemKey;
  price: number;
  note?: string;
}

export const APOTHECARY_BUY_CATALOG: TradeCatalogEntry[] = [
  { key: 'bread', price: 35, note: 'ฟื้นฟู +3 AP และ +10 HP' },
  { key: 'herb', price: 45, note: 'ฟื้นฟู +22 HP หรือใช้ทำแผลนักล่า' },
  { key: 'bloodVial', price: 65, note: 'ฟื้นฟู +35 HP และ +8 สติ' },
  { key: 'warmHerbTea', price: 75, note: 'ฟื้นฟู +18 HP, +10 สติ, -6 Insight' },
  { key: 'lumenBandage', price: 85, note: 'ฟื้นฟู +28 HP, +8 สติ' },
  { key: 'bloodSedative', price: 110, note: 'ลด Insight -14, +3 AP, +12 สติ' },
  { key: 'boneMeal', price: 40, note: 'เร่งการเติบโตของแปลงดอกไม้' },
  { key: 'lumenSeed', price: 50, note: 'เมล็ดดอกลูเมนสำหรับปลูกในสวน' },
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
};

interface ApothecaryTradeModalProps {
  stats: GameStats;
  locationId: 'oedon_chapel' | 'iosefkas_clinic';
  onBuyItem: (itemKey: InventoryItemKey, price: number) => void;
  onSellItem: (itemKey: InventoryItemKey, price: number) => void;
  onClose: () => void;
}

export function ApothecaryTradeModal({
  stats,
  locationId,
  onBuyItem,
  onSellItem,
  onClose,
}: ApothecaryTradeModalProps) {
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const bloodEchoes = stats.bloodEchoes ?? 0;
  const isClinic = locationId === 'iosefkas_clinic';
  const isImposterClinic = isClinic && (stats.day >= 7 || stats.isBloodMoon);

  const sellableKeys = (Object.keys(APOTHECARY_SELL_PRICES) as InventoryItemKey[]).filter(
    (k) => Boolean(IT_DATA[k as keyof typeof IT_DATA]) && (stats.inventory[k] || 0) > 0
  );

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
                  ? "เคาน์เตอร์เวชภัณฑ์ · Iosefka's Clinic"
                  : 'โต๊ะแลกเปลี่ยนเวชภัณฑ์ · โบสถ์โอเดียน'}
              </span>
            </h2>
            <p className="text-[11px] font-sans text-zinc-400 truncate mt-0.5">
              {isImposterClinic
                ? 'หญิงในชุดกาวน์หลังเคาน์เตอร์จ้องมองสินค้าด้วยสายตาเย็นชา... แต่ยังคงรับแลก Blood Echoes ตามปกติ'
                : isClinic
                ? 'ตู้ยาของคลินิกยังพอมีเวชภัณฑ์สะอาดแบ่งปันแลกเปลี่ยนเป็น Blood Echoes'
                : 'มุมแลกเปลี่ยนเสบียงและสมุนไพรอย่างเงียบเชียบใต้แสงตะเกียงกำยานแห่งโบสถ์โอเดียน'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            aria-label="ปิดหน้าต่างแลกเปลี่ยนเวชภัณฑ์"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/70 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balance & Tabs Sub-bar */}
        <div className="px-4 py-2.5 sm:px-6 bg-zinc-950/90 border-b border-zinc-800/90 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 font-mono text-xs sm:text-sm tabular-nums">
            <Coins className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-zinc-400">Blood Echoes คงเหลือ:</span>
            <span className="font-bold text-amber-300">{bloodEchoes.toLocaleString()}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                setActiveTab('buy');
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded text-xs font-sans font-semibold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'buy'
                  ? 'bg-[#881337] border-rose-500 text-white'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              ซื้อเวชภัณฑ์ ({APOTHECARY_BUY_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                setActiveTab('sell');
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded text-xs font-sans font-semibold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'sell'
                  ? 'bg-amber-950/90 border-amber-500 text-amber-100'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              ขายวัตถุดิบ ({sellableKeys.length})
            </button>
          </div>
        </div>

        {/* Content List */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0">
          {activeTab === 'buy' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {APOTHECARY_BUY_CATALOG.map((entry) => {
                const item = IT_DATA[entry.key as keyof typeof IT_DATA];
                if (!item) return null;
                const owned = stats.inventory[entry.key] || 0;
                const canAfford = bloodEchoes >= entry.price;
                return (
                  <div
                    key={entry.key}
                    className="bg-zinc-900/90 border border-zinc-800 rounded p-3 flex flex-col justify-between gap-2.5"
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
                            มี {owned}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 font-sans mt-1 leading-snug">
                          {entry.note || item.desc}
                        </p>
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
                          ? 'bg-[#881337]/45 hover:bg-[#881337] border-rose-800/80 text-rose-100 cursor-pointer'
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
              })}
            </div>
          ) : sellableKeys.length === 0 ? (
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
          )}
        </div>
      </div>
    </div>
  );
}
