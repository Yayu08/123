import React from 'react';
import { ScrollText, X } from 'lucide-react';
import { TimePhase } from '../types/game';

export interface DialogueLogEntry {
  id: number;
  speaker: string;
  text: string;
  timePhase: TimePhase;
  eventTag?: string;
}

interface DialogueLogModalProps {
  day: number;
  entries: DialogueLogEntry[];
  onClose: () => void;
}

export function DialogueLogModal({ day, entries, onClose }: DialogueLogModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 font-serif">
      <div className="max-w-2xl w-full max-h-[82dvh] bg-[#100d0e] border border-zinc-700/80 rounded-lg shadow-2xl flex flex-col overflow-hidden text-zinc-200">
        <div className="px-5 py-3.5 bg-[#161113] border-b border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ScrollText className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-amber-100">
                ประวัติคำพูด (วันที่ {day})
              </h2>
              <p className="text-[11px] text-zinc-400">
                บันทึกบทสนทนาและเหตุการณ์ทั้งหมดที่เกิดขึ้นในวันนี้ ({entries.length} รายการ)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดประวัติคำพูด"
            className="text-zinc-400 hover:text-white p-1.5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3">
          {entries.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-500">
              ยังไม่มีบทสนทนาที่บันทึกไว้ในวันนี้
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="p-3.5 bg-zinc-950/90 border border-zinc-800/90 rounded space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span
                    className={`font-bold ${
                      entry.speaker.includes('อีกา')
                        ? 'text-rose-400'
                        : entry.speaker.includes('นักล่า')
                        ? 'text-amber-300'
                        : 'text-zinc-400'
                    }`}
                  >
                    {entry.speaker}
                  </span>
                  <span className="text-zinc-500">{entry.timePhase}</span>
                </div>
                {entry.eventTag && (
                  <div className="text-[10px] text-rose-300/80 font-mono">
                    {entry.eventTag}
                  </div>
                )}
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                  {entry.text}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
