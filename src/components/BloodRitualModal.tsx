import { useState } from 'react';
import { CompanionId, GameStats } from '../types/game';
import { BloodBaseType, ReagentType, RitualMode } from '../data/reactionEngine';
import { X, Droplet, FlaskConical, Syringe, Wine } from 'lucide-react';

interface BloodRitualModalProps {
  stats: GameStats;
  activeCompanion?: CompanionId;
  isHunterPresentHere?: boolean;
  onExecute: (bloodBase: BloodBaseType, reagent: ReagentType, mode: RitualMode) => void;
  onOpenCrafting?: () => void;
  onClose: () => void;
}

export function BloodRitualModal({
  stats,
  activeCompanion = 'hunter',
  isHunterPresentHere,
  onExecute,
  onOpenCrafting,
  onClose,
}: BloodRitualModalProps) {
  const hunterPresentHere =
    isHunterPresentHere !== undefined
      ? isHunterPresentHere
      : activeCompanion !== 'crow' && stats.isHunterPresent;
  const [bloodBase, setBloodBase] = useState<BloodBaseType>('miracle_self');
  const [reagent, setReagent] = useState<ReagentType>(
    stats.inventory.herb > 0 ? 'herb' : 'saline'
  );
  const [mode, setMode] = useState<RitualMode>(
    hunterPresentHere ? 'ministration' : 'distill'
  );

  const bloodBases: Array<{
    id: BloodBaseType;
    title: string;
    subtitle: string;
    effectHint: string;
  }> = [
    {
      id: 'miracle_self',
      title: 'โลหิตปาฏิหาริย์ของเจ้าเอง (กรีดข้อมือสด)',
      subtitle: 'เลือดรสหวานละมุน ไม่ขมฝาด และส่งกลิ่นหอมเย้ายวนชวนลุ่มหลง',
      effectHint: 'ผูกพัน +10 · ระแวง -7 · สติ -4',
    },
    {
      id: 'old_church',
      title: 'โลหิตโบราณเข้มข้น (คลังโบสถ์แห่งการรักษา)',
      subtitle: 'โอสถโลหิตมาตรฐานสำหรับปลอบประโลมนักล่า',
      effectHint: 'ผูกพัน +6 · คุ้นชิน +5 · ระแวง -5',
    },
    {
      id: 'cainhurst_tainted',
      title: 'โลหิตต้องห้ามเคนเฮิร์สต์ (ปนเปื้อนคำสาป)',
      subtitle: 'กระตุ้นความลุ่มหลงรุนแรงและพิษคลั่ง',
      effectHint: 'ผูกพัน +7 · หมกมุ่น +8 · ลุ่มหลงอีกา +5 · สติ -6',
    },
  ];

  const reagents: Array<{
    id: ReagentType;
    name: string;
    count: number | null;
    effectHint: string;
    disabled: boolean;
  }> = [
    {
      id: 'herb',
      name: 'สมุนไพรห้ามเลือด (Blood-staunching Herb)',
      count: stats.inventory.herb,
      effectHint: 'ลดระแวงอีกขั้น (-3) และช่วยสมานแผล',
      disabled: stats.inventory.herb <= 0,
    },
    {
      id: 'lumen',
      name: 'ดอกบุปผาดารา (Lumenflower)',
      count: stats.inventory.lumen,
      effectHint: 'ฟื้นฟูสติสัมปชัญญะ (+12) และชำระล้างพิษอสูร',
      disabled: stats.inventory.lumen <= 0,
    },
    {
      id: 'bloodRose',
      name: 'ดอกกุหลาบโลหิต (Blood Rose)',
      count: stats.inventory.bloodRose,
      effectHint: 'เพิ่มความผูกพันอย่างมาก (+6) และกระตุ้นความหลงใหล',
      disabled: stats.inventory.bloodRose <= 0,
    },
    {
      id: 'saline',
      name: 'น้ำเกลือบริสุทธิ์และทิงเจอร์สมุนไพร (Purified Saline & Herbal Tincture)',
      count: null,
      effectHint: 'วัตถุดิบพื้นฐานของแพทย์ศาสนจักร (ไม่จำกัด)',
      disabled: false,
    },
  ];

  // hunterPresentHere computed from current location above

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
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md shrink-0">
          <div className="flex items-center space-x-2 text-rose-400 min-w-0">
            <Droplet className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold tracking-wider truncate">
              พิธีถ่ายเลือดและปรุงยาโลหิตแห่งศาสนจักร (-2 AP)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างพิธีถ่ายเลือด"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-3 sm:p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
          {/* Step 1: Select Ritual Mode */}
          <div>
            <div className="text-xs font-mono uppercase text-zinc-400 mb-2">
              1. เลือกรูปแบบพิธีกรรมของโบสถ์แห่งการรักษา
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => hunterPresentHere && setMode('ministration')}
                disabled={!hunterPresentHere}
                className={`min-h-[44px] p-3 rounded border text-left transition flex items-start space-x-2.5 ${
                  !hunterPresentHere
                    ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                    : mode === 'ministration'
                    ? 'bg-rose-950/60 border-rose-500 text-rose-100 cursor-pointer'
                    : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-600 text-zinc-300 cursor-pointer'
                }`}
              >
                <Syringe className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm font-bold">
                    ถ่ายเลือดให้แก่นักล่าโดยตรง {!hunterPresentHere && '(ไม่อยู่)'}
                  </div>
                  <div className="text-[11px] text-zinc-400 font-sans">
                    ให้เขาประคองข้อมือและดื่มโลหิตรสหวานหอมสดๆ เพื่อประทังสติและผูกวิญญาณ
                  </div>
                </div>
              </button>

              <button
                onClick={() => setMode('bottle_hunter')}
                className={`min-h-[44px] p-3 rounded border text-left transition flex items-start space-x-2.5 cursor-pointer ${
                  mode === 'bottle_hunter'
                    ? 'bg-rose-950/60 border-rose-500 text-rose-100'
                    : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-600 text-zinc-300'
                }`}
              >
                <Droplet className="w-4 h-4 text-rose-300 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm font-bold">ถ่ายเลือดลงขวดให้นักล่า</div>
                  <div className="text-[11px] text-zinc-400 font-sans">
                    บรรจุ "ขวดเลือดหมอปรุงพิเศษ" ไว้ส่งมอบให้นักล่า
                  </div>
                </div>
              </button>

              <button
                onClick={() => setMode('distill_crow')}
                className={`min-h-[44px] p-3 rounded border text-left transition flex items-start space-x-2.5 cursor-pointer ${
                  mode === 'distill_crow'
                    ? 'bg-red-950/60 border-red-500 text-red-100'
                    : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-600 text-zinc-300'
                }`}
              >
                <Wine className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm font-bold">กลั่นยาให้ Bloody Crow</div>
                  <div className="text-[11px] text-zinc-400 font-sans">
                    สกัด "ยาโลหิตปรุงพิเศษ" เตรียมนำไปถวายอีกาโลหิต
                  </div>
                </div>
              </button>

              <button
                onClick={() => setMode('distill')}
                className={`min-h-[44px] p-3 rounded border text-left transition flex items-start space-x-2.5 cursor-pointer ${
                  mode === 'distill'
                    ? 'bg-amber-950/60 border-amber-500 text-amber-100'
                    : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-600 text-zinc-300'
                }`}
              >
                <FlaskConical className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm font-bold">กลั่นยาโลหิตเก็บเข้าคลัง</div>
                  <div className="text-[11px] text-zinc-400 font-sans">
                    ปรุงโอสถโลหิตและน้ำอมฤตเก็บสำรองไว้ใช้เอง
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: Select Blood Base */}
          <div>
            <div className="text-xs font-mono uppercase text-zinc-400 mb-2">
              2. เลือกแหล่งโลหิตตั้งต้น (Blood Base)
            </div>
            <div className="space-y-2">
              {bloodBases.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBloodBase(b.id)}
                  className={`w-full min-h-[44px] p-2.5 sm:p-3 rounded border text-left transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 cursor-pointer ${
                    bloodBase === b.id
                      ? 'bg-[#881337]/40 border-rose-500 text-zinc-100'
                      : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                  }`}
                >
                  <div>
                    <div className="text-xs sm:text-sm font-semibold">{b.title}</div>
                    <div className="text-[11px] text-zinc-400 font-sans">{b.subtitle}</div>
                  </div>
                  <span className="text-[11px] font-mono text-rose-300 shrink-0">{b.effectHint}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Select Reagent */}
          <div>
            <div className="text-xs font-mono uppercase text-zinc-400 mb-2">
              3. เลือกสารสกัดผสม (Reagent Catalyst)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {reagents.map((r) => (
                <button
                  key={r.id}
                  onClick={() => !r.disabled && setReagent(r.id)}
                  disabled={r.disabled}
                  className={`min-h-[44px] p-2.5 rounded border text-left transition flex flex-col justify-between ${
                    r.disabled
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed'
                      : reagent === r.id
                      ? 'bg-purple-950/60 border-purple-400 text-purple-100 cursor-pointer'
                      : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700 text-zinc-300 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold">{r.name}</span>
                    <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                      {r.count === null ? '∞' : `เหลือ ${r.count}`}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 font-sans mt-1">{r.effectHint}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Confirm */}
        <div className="p-3 sm:p-4 bg-zinc-900/90 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div>
            {onOpenCrafting && (
              <button
                type="button"
                onClick={onOpenCrafting}
                className="min-h-[44px] px-3.5 py-2 bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-600/70 text-emerald-200 rounded text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer"
              >
                <FlaskConical className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>โต๊ะคราฟต์โอสถ (0 AP)</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              ยกเลิก
            </button>
          <button
            onClick={() => onExecute(bloodBase, reagent, mode)}
            className="min-h-[44px] px-5 py-2 bg-[#881337] hover:bg-rose-800 text-zinc-100 rounded text-xs sm:text-sm font-semibold uppercase tracking-wider shadow-[0_0_15px_rgba(136,19,55,0.5)] transition flex items-center space-x-2 cursor-pointer"
          >
            <Droplet className="w-4 h-4" />
            <span>เริ่มพิธีถ่ายเลือด / สกัดโอสถ (-2 AP)</span>
          </button>
          </div>
        </div>
      </div>
    </div>
  );
}
