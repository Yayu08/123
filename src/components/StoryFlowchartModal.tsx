import React from 'react';
import { GitBranch, RotateCcw, Lock, CheckCircle2, X, Bookmark } from 'lucide-react';
import { BranchCheckpoint, EndingInfo, GameStats } from '../types/game';
import { getActiveStoryFlags } from '../data/storyFlags';

interface StoryFlowchartModalProps {
  stats: GameStats;
  endings: EndingInfo[];
  onRewindToCheckpoint: (checkpoint: BranchCheckpoint) => void;
  onClose: () => void;
}

const ENDING_GROUPS = [
  {
    title: 'เส้นทางนักล่า (Male Hunter Route)',
    accent: 'border-amber-700/70 bg-amber-950/20 text-amber-200',
    ids: [1, 4, 5, 6, 7, 8, 9, 10],
  },
  {
    title: 'เส้นทางศาสนจักรและความวิปลาส (Church / Insight)',
    accent: 'border-purple-700/70 bg-purple-950/20 text-purple-200',
    ids: [2, 3],
  },
  {
    title: 'เส้นทางอีกาโลหิตแห่งเคนเฮิร์สต์ (Bloody Crow Route)',
    accent: 'border-rose-700/70 bg-rose-950/25 text-rose-200',
    ids: [11, 12, 13, 14, 15, 16, 17, 18, 23],
  },
  {
    title: 'เส้นทาง Great Ones & โศกนาฏกรรมยาร์นัม (Cosmic / Lore)',
    accent: 'border-indigo-700/70 bg-indigo-950/25 text-indigo-200',
    ids: [24, 25, 26, 27, 28],
  },
  {
    title: 'เส้นทางลับใต้สายตาในความมืด & จุดจบลับ (Hidden Endings)',
    accent: 'border-sky-700/70 bg-sky-950/25 text-sky-200',
    ids: [19, 20, 21, 22, 29, 30, 31],
  },
];

const TIMELINE_NODES = [
  { id: 'day1', day: 1, title: 'วันที่ 1: จุดเริ่มต้นหลังซี่กรงเหล็ก', desc: 'พบนักล่าปริศนา เริ่มปลูกดอกไม้และสำรวจยาร์แธม' },
  { id: 'day5', day: 5, title: 'วันที่ 5: ทางแยกความไว้ใจ', desc: 'เริ่มปลดล็อกบทสนทนาลับและส่งผลต่อความหึงหวงรักสามเส้า' },
  { id: 'day8', day: 8, title: 'วันที่ 8: คืนพระจันทร์สีเลือด (จุดแยกสาย)', desc: 'เพดานความลุ่มหลงโลหิตปลดล็อกถึง 70 และเกิดเหตุการณ์สุ่มรุนแรงขึ้น' },
  { id: 'day16', day: 16, title: 'วันที่ 16: ช่วงท้ายสู่คำสาบานสูงสุด', desc: 'ปลดล็อกความสัมพันธ์เต็ม 100 และจุดเปลี่ยนฉากจบหลักทั้งหมด' },
  { id: 'day30', day: 30, title: 'วันที่ 30: บทสรุปแห่งยาร์แธม', desc: 'ตัดสินฉากจบอัตโนมัติจากค่าสถานะและธงเหตุการณ์ทั้งหมด' },
];

export function StoryFlowchartModal({
  stats,
  endings,
  onRewindToCheckpoint,
  onClose,
}: StoryFlowchartModalProps) {
  const checkpoints = stats.branchCheckpoints || [];
  const activeFlags = getActiveStoryFlags(stats.storyFlags);
  const unlockedCount = endings.filter((e) => e.unlocked).length;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-5xl w-full max-h-[85dvh] sm:max-h-[88dvh] bg-[#0e0b0d] border border-zinc-700/80 rounded-lg shadow-2xl flex flex-col overflow-hidden text-zinc-200"
      >
        {/* Header */}
        <div className="sticky top-0 z-50 px-4 sm:px-5 py-3 bg-[#141013]/95 backdrop-blur-md border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <GitBranch className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold text-amber-100 truncate">
                ผังเนื้อเรื่อง 30 วัน & เส้นทางฉากจบ ({unlockedCount}/{endings.length})
              </h2>
              <p className="text-[11px] text-zinc-400 truncate">
                ดูจุดแยกสำคัญ ย้อนกลับไปจุดบันทึกที่เคยผ่าน และตรวจสอบความคืบหน้าฉากจบทั้ง {endings.length} แบบ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดผังเนื้อเรื่อง"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* 1. 30-Day Timeline & Rewind Checkpoints */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-amber-300 tracking-wide">
                เส้นเวลาหลัก 30 วัน (จุดแยกสำคัญ)
              </h3>
              <span className="text-[11px] font-mono text-zinc-400">
                ปัจจุบัน: วันที่ {stats.day}/{stats.maxDays} · {stats.timePhase}
              </span>
            </div>

            <div className="relative pl-5 border-l-2 border-zinc-800 space-y-3">
              {TIMELINE_NODES.map((node) => {
                const reached = stats.day >= node.day;
                const matchedCp = checkpoints.find((c) => c.day === node.day && c.id.startsWith('day_'));
                return (
                  <div key={node.id} className="relative">
                    <span
                      className={`absolute -left-[27px] top-2 w-3.5 h-3.5 rounded-full border-2 ${
                        reached
                          ? 'bg-amber-500 border-amber-200 shadow-[0_0_8px_rgba(245,158,11,0.7)]'
                          : 'bg-zinc-900 border-zinc-600'
                      }`}
                    />
                    <div
                      className={`p-3 border rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                        reached
                          ? 'bg-zinc-900/90 border-amber-900/60'
                          : 'bg-zinc-950/60 border-zinc-900 opacity-60'
                      }`}
                    >
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-zinc-100">{node.title}</div>
                        <p className="text-[11px] text-zinc-400">{node.desc}</p>
                      </div>
                      {matchedCp && (
                        <button
                          type="button"
                          onClick={() => onRewindToCheckpoint(matchedCp)}
                          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-amber-950/80 hover:bg-amber-900 border border-amber-600/70 text-amber-200 rounded transition cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>ย้อนกลับจุดนี้</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. Saved Branch Checkpoints (Milestones 30/50/75/90 + Day Marks) */}
          {checkpoints.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-sm font-bold text-sky-300 tracking-wide">
                จุดแยกที่บันทึกไว้ทั้งหมด ({checkpoints.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {checkpoints.map((cp) => (
                  <div
                    key={cp.id}
                    className={`p-3 border rounded flex flex-col justify-between gap-2 ${
                      cp.routeHint === 'crow'
                        ? 'bg-rose-950/25 border-rose-800/60'
                        : cp.routeHint === 'hunter'
                        ? 'bg-amber-950/20 border-amber-800/60'
                        : 'bg-zinc-900/80 border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-zinc-100">{cp.label}</div>
                      <div className="text-[11px] font-mono text-zinc-400 mt-0.5">
                        วันที่ {cp.day} · {cp.timePhase}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRewindToCheckpoint(cp)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold bg-zinc-950 hover:bg-zinc-800 border border-zinc-600 text-zinc-200 rounded transition cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>ย้อนไปเลือกเส้นทางอื่น</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. Active Story Flags Summary */}
          {activeFlags.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                <Bookmark className="w-4 h-4" />
                <span>ธงเหตุการณ์ที่มีผลต่อเส้นเรื่องปัจจุบัน ({activeFlags.length})</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {activeFlags.map((flag) => (
                  <span
                    key={flag.key}
                    title={flag.impactHint}
                    className={`px-2.5 py-1 text-[11px] border rounded ${
                      flag.route === 'crow'
                        ? 'bg-rose-950/40 border-rose-700/60 text-rose-200'
                        : flag.route === 'hunter'
                        ? 'bg-amber-950/40 border-amber-700/60 text-amber-200'
                        : 'bg-sky-950/40 border-sky-700/60 text-sky-200'
                    }`}
                  >
                    {flag.label}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* 4. All 22 Endings Route Map */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-rose-300 tracking-wide">
              แผนผังเส้นทางฉากจบทั้ง {endings.length} แบบ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ENDING_GROUPS.map((group) => (
                <div key={group.title} className={`p-3.5 border rounded space-y-2 ${group.accent}`}>
                  <h4 className="text-xs sm:text-sm font-bold">{group.title}</h4>
                  <div className="space-y-1.5">
                    {group.ids.map((eid) => {
                      const info = endings.find((e) => e.id === eid);
                      if (!info) return null;
                      return (
                        <div
                          key={eid}
                          className={`px-2.5 py-1.5 rounded border flex items-center gap-2 text-xs ${
                            info.unlocked
                              ? 'bg-black/45 border-emerald-700/60 text-zinc-100'
                              : 'bg-black/30 border-zinc-800/80 text-zinc-500'
                          }`}
                        >
                          {info.unlocked ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                          )}
                          <span className="font-mono text-[11px] shrink-0">#{eid}</span>
                          <span className="truncate">
                            {info.unlocked ? info.title : 'ยังไม่ปลดล็อก'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
