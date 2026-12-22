import React, { useState } from 'react';
import { X, Sprout, Droplets, Sparkles, Shovel, FlaskConical, Search } from 'lucide-react';
import { GardenPlot, GardenSeedType } from '../types/game';
import { PixelItemIcon } from './PixelItemIcon';

interface GardenPlotModalProps {
  plots: GardenPlot[];
  currentDay: number;
  ap: number;
  seeds: {
    lumenSeed: number;
    bloodRoseSeed: number;
    moonFlowerSeed: number;
    bloodHerbSeed: number;
    subterraneanFruitSeed: number;
  };
  boneMeal: number;
  onTill: (plotId: number) => void;
  onPlant: (plotId: number, seedType: GardenSeedType) => void;
  onWater: (plotId: number) => void;
  onFertilize: (plotId: number) => void;
  onHarvest: (plotId: number) => void;
  onForageGarden: () => void;
  onClose: () => void;
}

const SEED_OPTIONS: Array<{
  key: GardenSeedType;
  label: string;
  shortLabel: string;
  harvestLabel: string;
  btnClass: string;
  countClass: string;
}> = [
  {
    key: 'lumenSeed',
    label: 'ดอกลูเมน (Lumenflower)',
    shortLabel: 'ดอกลูเมน',
    harvestLabel: 'บุปผาดารา',
    btnClass: 'bg-cyan-950/55 hover:bg-cyan-900/70 border-cyan-800/70 text-cyan-200',
    countClass: 'text-cyan-300',
  },
  {
    key: 'bloodRoseSeed',
    label: 'กุหลาบโลหิต (Blood Rose)',
    shortLabel: 'กุหลาบโลหิต',
    harvestLabel: 'กุหลาบโลหิต',
    btnClass: 'bg-rose-950/55 hover:bg-rose-900/70 border-rose-800/70 text-rose-200',
    countClass: 'text-rose-300',
  },
  {
    key: 'moonFlowerSeed',
    label: 'ดอกไม้จันทรา (Moon Flower)',
    shortLabel: 'ดอกไม้จันทรา',
    harvestLabel: 'ดอกไม้จันทรา',
    btnClass: 'bg-purple-950/55 hover:bg-purple-900/70 border-purple-800/70 text-purple-200',
    countClass: 'text-purple-300',
  },
  {
    key: 'bloodHerbSeed',
    label: 'สมุนไพรเลือด (Blood Herb)',
    shortLabel: 'สมุนไพรเลือด',
    harvestLabel: 'สมุนไพร x2',
    btnClass: 'bg-emerald-950/55 hover:bg-emerald-900/70 border-emerald-800/70 text-emerald-200',
    countClass: 'text-emerald-300',
  },
  {
    key: 'subterraneanFruitSeed',
    label: 'ผลไม้ใต้ดิน (Subterranean Fruit)',
    shortLabel: 'ผลไม้ใต้ดิน',
    harvestLabel: 'ผลไม้ใต้ดิน',
    btnClass: 'bg-amber-950/55 hover:bg-amber-900/70 border-amber-800/70 text-amber-200',
    countClass: 'text-amber-300',
  },
];

export function GardenPlotModal({
  plots,
  currentDay,
  ap,
  seeds,
  boneMeal,
  onTill,
  onPlant,
  onWater,
  onFertilize,
  onHarvest,
  onForageGarden,
  onClose,
}: GardenPlotModalProps) {
  const [bgSrc, setBgSrc] = useState('/src/assets/images/churchyard_garden_plots_1797692877178.jpg');

  const getSeedName = (type: GardenSeedType | null, isTilled: boolean) => {
    const found = SEED_OPTIONS.find((s) => s.key === type);
    if (found) return found.label;
    return isTilled ? 'ดินพรวนแล้ว (พร้อมหว่านเมล็ด)' : 'ดินแข็งแห้ง (ต้องใช้จอบพรวน)';
  };

  const getPlotIconKey = (plot: GardenPlot) => {
    if (!plot.seedType || plot.stage === 'empty') {
      if (!plot.isTilled) return 'emptySoil';
      return plot.wateredDay === currentDay ? 'wetSoil' : 'tilledSoil';
    }
    if (plot.stage === 'blooming') {
      if (plot.seedType === 'lumenSeed') return 'lumen';
      if (plot.seedType === 'bloodRoseSeed') return 'bloodRose';
      if (plot.seedType === 'moonFlowerSeed') return 'moonFlower';
      if (plot.seedType === 'bloodHerbSeed') return 'herb';
      return 'subterraneanFruit';
    }
    return plot.seedType;
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[#101211] border border-emerald-900/60 w-[96vw] max-w-4xl max-h-[85dvh] sm:max-h-[90dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        {/* Church Garden Background Artwork */}
        <img
          src={bgSrc}
          alt="สวนหลังโบสถ์และแปลงดอกไม้"
          referrerPolicy="no-referrer"
          onError={() => {
            if (bgSrc.startsWith('/assets/') && !bgSrc.startsWith('/public/')) {
              setBgSrc('/public' + bgSrc);
            }
          }}
          style={{ imageRendering: 'pixelated' }}
          className="absolute inset-0 w-full h-full object-cover opacity-22 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/85 via-[#09090b]/78 to-[#09090b]/94 pointer-events-none" />

        {/* Header */}
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800/80 bg-emerald-950/90 backdrop-blur-md shrink-0">
          <div className="flex items-center space-x-2 text-emerald-400 min-w-0">
            <Sprout className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold tracking-wider truncate">
              แปลงเพาะปลูกหลังโบสถ์ (Stardew-Style Garden)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดแปลงเพาะปลูก"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10 p-3 sm:p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
          {/* Inventory Summary + Forage Supply Action */}
          <div className="bg-zinc-900/85 border border-zinc-800 rounded-lg p-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] uppercase font-mono text-zinc-400">
                เมล็ดพันธุ์และปุ๋ยในย่าม (วันที่ {currentDay} · AP คงเหลือ: {ap})
              </span>
              <button
                onClick={onForageGarden}
                disabled={ap < 1}
                className="flex items-center space-x-1.5 px-2.5 py-1 bg-stone-800 hover:bg-stone-700 disabled:opacity-40 border border-stone-600 rounded text-[11px] font-mono text-amber-200 transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-amber-400" />
                <span>คุ้ยหาเมล็ด/ปุ๋ยกระดูก (-1 AP)</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
              {SEED_OPTIONS.map((opt) => (
                <span
                  key={opt.key}
                  className="flex items-center space-x-1 px-2 py-1 bg-zinc-950/90 border border-zinc-800 rounded"
                >
                  <PixelItemIcon itemKey={opt.key} size={16} />
                  <span>{opt.shortLabel}:</span>
                  <b className={`tabular-nums ${opt.countClass}`}>{seeds[opt.key]}</b>
                </span>
              ))}
              <span className="flex items-center space-x-1 px-2 py-1 bg-stone-950/90 border border-amber-900/60 rounded">
                <PixelItemIcon itemKey="boneMeal" size={16} />
                <span>ปุ๋ยกระดูก:</span>
                <b className="tabular-nums text-amber-300">{boneMeal}</b>
              </span>
            </div>
          </div>

          <p className="text-[11px] sm:text-xs text-zinc-300 text-center font-sans">
            ขั้นตอนดูแลแปลงดิน: <b>ใช้จอบพรวนดิน</b> → <b>หว่านเมล็ด</b> →{' '}
            <b className="text-blue-300">รดน้ำทุกวัน</b> (ดินจะเปลี่ยนเป็นสีน้ำตาลเข้มชุ่มน้ำ หากไม่รดจะโตช้า) →{' '}
            <b className="text-amber-300">ใส่ปุ๋ยกระดูก (Bone Meal)</b> เพื่อเร่งโต → <b>เก็บเกี่ยวผลผลิต</b>!
          </p>

          {/* 3 Interactive Stardew Plots Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            {plots.map((plot) => {
              const progress = Math.min(3, Math.max(0, plot.growthProgress ?? 0));
              const progressPct = Math.round((progress / 3) * 100);
              const isReady = plot.stage === 'blooming';
              const isWateredToday = plot.wateredDay === currentDay;
              const isDryPlanted = plot.stage !== 'empty' && !isReady && !isWateredToday;

              // Dynamic Stardew-style soil tile appearance
              const soilBoxClass = isReady
                ? 'bg-emerald-950/45 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.28)]'
                : isWateredToday
                ? 'bg-[#1a110b] border-blue-700/80 shadow-[inset_0_0_26px_rgba(30,64,175,0.28)]'
                : plot.isTilled
                ? 'bg-[#2a1c12] border-amber-800/70'
                : 'bg-[#1f1c19] border-stone-700';

              return (
                <div
                  key={plot.id}
                  className={`backdrop-blur-sm border-2 rounded-lg p-3.5 sm:p-4 flex flex-col justify-between transition-colors ${soilBoxClass}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono border-b border-black/30 pb-1.5">
                      <span className="text-zinc-300 font-bold">แปลงที่ #{plot.id}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] border ${
                          isReady
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                            : plot.stage === 'growing'
                            ? 'bg-amber-950 text-amber-300 border-amber-800'
                            : plot.stage === 'seed'
                            ? 'bg-blue-950 text-blue-300 border-blue-800'
                            : plot.isTilled
                            ? 'bg-amber-950/70 text-amber-200 border-amber-800/70'
                            : 'bg-stone-900 text-stone-400 border-stone-700'
                        }`}
                      >
                        {isReady
                          ? 'ผลิบานพร้อมเก็บ!'
                          : plot.stage === 'growing'
                          ? `กำลังโต ${progressPct}%`
                          : plot.stage === 'seed'
                          ? `เพิ่งหว่าน ${progressPct}%`
                          : plot.isTilled
                          ? 'พรวนดินแล้ว'
                          : 'ยังไม่พรวน'}
                      </span>
                    </div>

                    {/* Visual Soil Tile Center */}
                    <div className="py-2.5 flex flex-col items-center justify-center text-center space-y-1.5">
                      <div
                        className={`w-20 h-20 rounded-lg border-2 flex items-center justify-center relative ${
                          isWateredToday
                            ? 'bg-[#120b07] border-blue-600/70'
                            : plot.isTilled
                            ? 'bg-[#362213] border-amber-900'
                            : 'bg-stone-900 border-stone-700'
                        }`}
                      >
                        <PixelItemIcon
                          itemKey={getPlotIconKey(plot)}
                          size={50}
                          className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]"
                        />
                        {plot.fertilized && plot.stage !== 'empty' && (
                          <span
                            title="ใส่ปุ๋ยกระดูกแล้ว"
                            className="absolute -top-2 -right-2 px-1 py-0.5 bg-amber-950 border border-amber-500 rounded text-[9px] font-mono text-amber-200"
                          >
                            ✦ ปุ๋ย
                          </span>
                        )}
                      </div>

                      <h4 className="font-semibold text-xs sm:text-sm text-zinc-100">
                        {getSeedName(plot.seedType, plot.isTilled)}
                      </h4>

                      {/* Moisture & Growth Status */}
                      {plot.stage !== 'empty' && (
                        <div className="w-full space-y-1 pt-0.5">
                          <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden border border-zinc-800">
                            <div
                              style={{ width: `${progressPct}%` }}
                              className={`h-full transition-all duration-300 ${
                                isReady
                                  ? 'bg-emerald-400'
                                  : plot.fertilized
                                  ? 'bg-gradient-to-r from-emerald-500 to-amber-400'
                                  : 'bg-emerald-600'
                              }`}
                            />
                          </div>
                          <p
                            className={`text-[10px] font-mono ${
                              isReady
                                ? 'text-emerald-300'
                                : isWateredToday
                                ? 'text-blue-300'
                                : isDryPlanted
                                ? 'text-amber-300'
                                : 'text-zinc-400'
                            }`}
                          >
                            {isReady
                              ? 'เติบโตเต็มที่แล้ว เก็บเกี่ยวได้เลย!'
                              : isWateredToday
                              ? 'ดินเปียกชุ่มน้ำสีเข้ม (โตปกติในวันถัดไป)'
                              : 'ดินแห้ง! รีบมาลดน้ำ มิฉะนั้นจะโตช้า'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interactive Plot Actions */}
                  <div className="pt-2.5 border-t border-black/30 space-y-2">
                    {plot.stage === 'empty' && !plot.isTilled ? (
                      <button
                        onClick={() => onTill(plot.id)}
                        className="w-full min-h-[42px] py-2 bg-stone-800 hover:bg-amber-900/70 border border-amber-800/80 rounded text-xs font-semibold text-amber-200 transition flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <Shovel className="w-4 h-4 text-amber-400" />
                        <span>ใช้จอบพรวนดิน (Till Soil)</span>
                      </button>
                    ) : plot.stage === 'empty' && plot.isTilled ? (
                      <div className="space-y-1">
                        <span className="block text-[10px] text-amber-200/90 text-center font-mono">
                          เลือกเมล็ดพันธุ์ที่จะหว่าน:
                        </span>
                        <div className="grid grid-cols-1 gap-1">
                          {SEED_OPTIONS.map((opt) => (
                            <button
                              key={opt.key}
                              onClick={() => onPlant(plot.id, opt.key)}
                              disabled={seeds[opt.key] <= 0}
                              className={`w-full min-h-[34px] px-2 py-1 border rounded text-[11px] flex items-center justify-between transition cursor-pointer disabled:opacity-30 ${opt.btnClass}`}
                            >
                              <span className="flex items-center space-x-1.5 truncate">
                                <PixelItemIcon itemKey={opt.key} size={14} />
                                <span className="truncate">{opt.shortLabel}</span>
                              </span>
                              <span className="font-mono font-bold tabular-nums">
                                ({seeds[opt.key]})
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : isReady ? (
                      <button
                        onClick={() => onHarvest(plot.id)}
                        className="w-full min-h-[42px] py-2 bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider rounded shadow-[0_0_15px_rgba(16,185,129,0.5)] transition flex items-center justify-center space-x-1 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>เก็บเกี่ยวผลผลิต!</span>
                      </button>
                    ) : (
                      <div className="space-y-1.5">
                        <button
                          onClick={() => onWater(plot.id)}
                          disabled={isWateredToday}
                          className={`w-full min-h-[38px] py-1.5 rounded text-xs font-semibold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                            isWateredToday
                              ? 'bg-blue-950/40 text-blue-300/70 cursor-not-allowed border border-blue-900/60'
                              : 'bg-blue-900/80 hover:bg-blue-800 border border-blue-500 text-blue-100 shadow-sm'
                          }`}
                        >
                          <Droplets className="w-3.5 h-3.5 text-blue-300" />
                          <span>
                            {isWateredToday ? 'รดน้ำแล้ว ดินชุ่มชื้น ✓' : 'รดน้ำแปลงดิน'}
                          </span>
                        </button>

                        <button
                          onClick={() => onFertilize(plot.id)}
                          disabled={boneMeal <= 0 || plot.fertilized}
                          className={`w-full min-h-[36px] py-1.5 rounded text-[11px] font-semibold flex items-center justify-center space-x-1.5 border transition cursor-pointer ${
                            plot.fertilized
                              ? 'bg-amber-950/35 text-amber-300/70 border-amber-900/60 cursor-not-allowed'
                              : 'bg-amber-950/75 hover:bg-amber-900 disabled:opacity-35 border-amber-700 text-amber-200'
                          }`}
                        >
                          <FlaskConical className="w-3.5 h-3.5 text-amber-400" />
                          <span>
                            {plot.fertilized
                              ? 'ใส่ปุ๋ยกระดูกแล้ว ✦'
                              : `ใส่ปุ๋ยกระดูกเร่งโต (${boneMeal})`}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 p-2.5 sm:p-3 bg-zinc-900/90 border-t border-zinc-800 text-center text-[11px] sm:text-xs text-zinc-400 font-mono">
          ผลผลิตสามารถนำไปปรุงยาโลหิตหรือมอบเป็นของขวัญ • เมื่อเก็บเกี่ยวมีโอกาสได้รับเมล็ดพันธุ์และปุ๋ยกระดูกคืน!
        </div>
      </div>
    </div>
  );
}
