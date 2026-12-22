import React from 'react';
import { X, Compass, Flower2, Skull, Castle, Church } from 'lucide-react';
import { audioManager } from './AudioController';

interface ExplorationModalProps {
  onSelectRoute: (routeId: string) => void;
  onClose: () => void;
}

export function ExplorationModal({ onSelectRoute, onClose }: ExplorationModalProps) {
  const routes = [
    {
      id: 'garden',
      title: 'สวนดอกไม้สีขาวหลังโบสถ์ (Lumenflower Garden)',
      desc: 'แอบย่องออกไปชมสวนดอกไม้บริสุทธิ์ท่ามกลางหมอกสีเลือด เสริมสร้างสติสัมปชัญญะและปลดล็อกเส้นทางโรแมนติก',
      icon: Flower2,
      color: 'text-emerald-400 border-emerald-900/50 hover:bg-emerald-950/30'
    },
    {
      id: 'alleys',
      title: 'ตรอกมืดแห่งยาร์นัม (Dark Yharnam Alleys)',
      desc: 'ลัดเลาะออกสู่ถนนอันตรายเพื่อค้นหาเสบียงและสมุนไพร แต่อาจเผชิญหน้ากับฝูงอสูรหรือคนวิปลาส',
      icon: Skull,
      color: 'text-rose-400 border-rose-900/50 hover:bg-rose-950/30'
    },
    {
      id: 'cainhurst',
      title: 'ระเบียงหน้าต่างชั้นบน (Cainhurst Window Balcony)',
      desc: 'พบปะกับอัศวินโลหิตแห่งเคนเฮิร์สต์ผู้เลอโฉมที่แอบปีนหน้าต่างมาเยี่ยมเยียนในยามวิกาล',
      icon: Castle,
      color: 'text-amber-400 border-amber-900/50 hover:bg-amber-950/30'
    },
    {
      id: 'church_altar',
      title: 'ห้องพิธีกรรมสูบเลือดของศาสนจักร (Church Blood Ritual)',
      desc: 'แอบลอบเข้าสู่ห้องลับใต้แท่นบูชาเพื่อค้นหาความลับและสะดือทารกศักดิ์สิทธิ์ (เสี่ยงสูง)',
      icon: Church,
      color: 'text-purple-400 border-purple-900/50 hover:bg-purple-950/30'
    }
  ];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2.5 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#121214] border border-zinc-800 w-full max-w-3xl max-h-[85dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md shrink-0 gap-2">
          <div className="flex items-center space-x-2 text-rose-500 min-w-0">
            <Compass className="w-5 h-5 shrink-0" />
            <h2 className="text-sm sm:text-lg font-bold tracking-wider truncate">แอบลอบออกไปข้างนอก (Forbidden Exploration)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสำรวจ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0 overflow-y-auto">
          {routes.map((r) => {
            const Icon = r.icon;
            return (
              <button
                key={r.id}
                onClick={() => {
                  audioManager.playClick();
                  onSelectRoute(r.id);
                }}
                className={`p-4 bg-zinc-900/70 border rounded-lg text-left flex flex-col justify-between transition cursor-pointer group ${r.color}`}
              >
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Icon className="w-5 h-5" />
                    <h3 className="font-semibold text-sm text-zinc-100 group-hover:text-rose-400">{r.title}</h3>
                  </div>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed">{r.desc}</p>
                </div>
                <div className="mt-4 text-xs font-mono text-rose-500 flex items-center space-x-1">
                  <span>เลือกเส้นทางนี้</span>
                  <span>▶</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-4 bg-zinc-900/80 border-t border-zinc-800 text-center text-xs text-zinc-500 font-mono">
          การออกสำรวจในยามวิกาลจะช่วยปลดล็อกเส้นทางและฉากจบพิเศษทั้ง 10 รูปแบบ
        </div>
      </div>
    </div>
  );
}
