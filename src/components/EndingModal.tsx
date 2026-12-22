import { X, Award, BookOpen } from 'lucide-react';
import { EndingInfo } from '../types/game';

interface EndingModalProps {
  ending: EndingInfo;
  onClose: () => void;
  onReturnToTitle: () => void;
}

export function EndingModal({ ending, onClose, onReturnToTitle }: EndingModalProps) {
  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-lg p-2.5 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#121214] border border-rose-900/60 w-full max-w-3xl max-h-[85dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-rose-950/70 backdrop-blur-md shrink-0">
          <div className="flex items-center space-x-2 text-rose-500">
            <Award className="w-6 h-6 animate-pulse shrink-0" />
            <span className="text-xs uppercase font-mono tracking-widest">ฉากจบ (Ending Reached)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างฉากจบ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 md:p-8 space-y-6 flex-1 min-h-0 overflow-y-auto">
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-3xl font-bold text-zinc-100 tracking-wide text-rose-600">
              {ending.title}
            </h1>
            <p className="text-xs uppercase font-mono text-zinc-400">{ending.subtitle}</p>
          </div>

          <div className="bg-zinc-900/80 p-5 rounded border border-zinc-800 space-y-3">
            <h3 className="text-xs uppercase font-mono tracking-wider text-rose-400 flex items-center space-x-1">
              <span>บทสรุปเหตุการณ์</span>
            </h3>
            <p className="text-sm md:text-base text-zinc-300 font-sans leading-relaxed">
              {ending.description}
            </p>
          </div>

          <div className="bg-[#0e0e11] p-5 rounded border border-rose-900/40 space-y-3 shadow-inner">
            <h3 className="text-xs uppercase font-mono tracking-wider text-amber-500 flex items-center space-x-2">
              <BookOpen className="w-4 h-4" />
              <span>บทส่งท้าย: หลังจากนั้น (Epilogue)</span>
            </h3>
            <p className="text-sm md:text-base text-zinc-300 font-sans leading-relaxed italic">
              "{ending.epilogue}"
            </p>
          </div>
        </div>

        <div className="p-3 sm:p-4 bg-zinc-900/95 border-t border-zinc-800 flex justify-end space-x-4 shrink-0">
          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#881337] hover:bg-rose-800 text-zinc-100 text-xs font-semibold uppercase tracking-wider rounded transition cursor-pointer"
          >
            กลับสู่หน้าจอหลัก (Return to Title)
          </button>
        </div>
      </div>
    </div>
  );
}
