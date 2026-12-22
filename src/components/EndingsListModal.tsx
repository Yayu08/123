import React from 'react';
import { EndingInfo } from '../types/game';
import { X, Award, BookOpen, Lock } from 'lucide-react';

interface EndingsListModalProps {
  endings: EndingInfo[];
  onClose: () => void;
  onSelectEnding: (ending: EndingInfo) => void;
}

export function EndingsListModal({ endings, onClose, onSelectEnding }: EndingsListModalProps) {
  const unlockedCount = endings.filter((e) => e.unlocked).length;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#121214] border border-zinc-800 w-[95vw] max-w-2xl sm:max-w-3xl max-h-[85dvh] sm:max-h-[88dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md shrink-0">
          <div className="flex items-center space-x-2 text-amber-500 min-w-0">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold tracking-wider truncate">
              บันทึกฉากจบทั้ง {endings.length} (Endings Codex · ปลดล็อก {unlockedCount}/{endings.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดบันทึกฉากจบ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 overflow-y-auto flex-1 min-h-0">
          {endings.map((ending) => (
            <div
              key={ending.id}
              onClick={() => ending.unlocked && onSelectEnding(ending)}
              className={`bg-zinc-900/70 border rounded-lg p-4 flex flex-col justify-between transition ${
                ending.unlocked
                  ? 'border-zinc-800 hover:border-amber-600/60 cursor-pointer group'
                  : 'border-zinc-900 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono uppercase px-2 py-0.5 bg-zinc-800 rounded text-amber-500">
                  ฉากจบที่ {ending.id}
                </span>
                {ending.unlocked ? (
                  <Award className="w-4 h-4 text-amber-500" />
                ) : (
                  <Lock className="w-4 h-4 text-zinc-600" />
                )}
              </div>

              <div>
                <h3 className={`font-semibold text-base mb-1 ${ending.unlocked ? 'text-zinc-100 group-hover:text-amber-400' : 'text-zinc-500'}`}>
                  {ending.unlocked ? ending.title : '????? (Locked Ending)'}
                </h3>
                <p className="text-xs text-zinc-400 font-sans mb-3">{ending.unlocked ? ending.subtitle : '?????'}</p>
                <p className="text-xs text-zinc-400 font-sans line-clamp-3">
                  {ending.unlocked ? ending.description : '???????????????????????????????????????????????????'}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 bg-zinc-900/80 border-t border-zinc-800 text-center text-xs text-zinc-500 font-mono">
          พิชิตตัวเลือกและการตัดสินใจต่างๆ เพื่อปลดล็อกฉากจบและบทส่งท้ายทั้ง {endings.length} รูปแบบ
        </div>
      </div>
    </div>
  );
}
