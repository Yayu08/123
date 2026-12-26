import { useState } from 'react';
import {
  X,
  FolderOpen,
  Clock,
  Sparkles,
  Zap,
  Bookmark,
  Trash2,
  User,
} from 'lucide-react';
import {
  UnifiedSaveRecord,
  clearAutoSaveFromLocalStorage,
  clearQuickSaveFromLocalStorage,
  deleteSaveSlot,
} from '../utils/saveSystem';
import { LocationType } from '../types/game';
import { LOCATION_BG_MAP } from './LocationBackground';
import { audioManager } from './AudioController';

interface TitleLoadSaveModalProps {
  saves: UnifiedSaveRecord[];
  onLoadSave: (entry: UnifiedSaveRecord) => void;
  onSavesChanged: () => void;
  onClose: () => void;
}

const MANUAL_SLOTS = [1, 2, 3, 4, 5, 6] as const;

function formatSavedTime(iso: string): string {
  if (!iso) return 'ไม่ทราบเวลาบันทึก';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'ไม่ทราบเวลาบันทึก';
    return d.toLocaleString('th-TH', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'ไม่ทราบเวลาบันทึก';
  }
}

function LocationMiniThumbnail({
  location,
  isBloodMoon,
}: {
  location: LocationType;
  isBloodMoon: boolean;
}) {
  const entry = LOCATION_BG_MAP[location] || LOCATION_BG_MAP.cell;
  const [src, setSrc] = useState(entry.src);

  return (
    <div className="relative w-24 h-16 sm:w-28 sm:h-20 shrink-0 rounded border border-zinc-700 overflow-hidden bg-zinc-950">
      <img
        src={src}
        alt={entry.shortLabel}
        style={{ imageRendering: 'pixelated' }}
        onError={() => {
          if (src.startsWith('/assets/') && !src.startsWith('/public/')) {
            setSrc('/public' + src);
          }
        }}
        className={`w-full h-full object-cover ${
          isBloodMoon ? 'brightness-90 saturate-150 hue-rotate-[-30deg]' : 'brightness-90'
        }`}
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-1.5 py-0.5">
        <span className="text-[10px] font-sans text-zinc-100 truncate block">
          {entry.shortLabel}
        </span>
      </div>
    </div>
  );
}

export function TitleLoadSaveModal({
  saves,
  onLoadSave,
  onSavesChanged,
  onClose,
}: TitleLoadSaveModalProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const latestSaveId = saves.length > 0 ? saves[0].id : null;
  const systemSaves = saves.filter((s) => s.kind === 'auto' || s.kind === 'quick');
  const slotRecordByNumber = new Map<number, UnifiedSaveRecord>();
  saves.forEach((s) => {
    if (s.kind === 'slot' && typeof s.slotId === 'number') {
      slotRecordByNumber.set(s.slotId, s);
    }
  });

  const handleDelete = (entry: UnifiedSaveRecord) => {
    audioManager.playClick();
    if (entry.kind === 'auto') {
      clearAutoSaveFromLocalStorage();
    } else if (entry.kind === 'quick') {
      clearQuickSaveFromLocalStorage();
    } else if (entry.kind === 'slot' && typeof entry.slotId === 'number') {
      deleteSaveSlot(entry.slotId);
    }
    setPendingDeleteId(null);
    onSavesChanged();
  };

  const renderFilledSaveCard = (entry: UnifiedSaveRecord) => {
    const isLatest = entry.id === latestSaveId;
    const playerName = entry.stats.playerName?.trim() || 'ยังไม่ระบุนาม';
    const isConfirmingDelete = pendingDeleteId === entry.id;

    const badgeStyle =
      entry.kind === 'auto'
        ? 'border-amber-700/70 bg-amber-950/50 text-amber-300'
        : entry.kind === 'quick'
        ? 'border-sky-700/70 bg-sky-950/50 text-sky-300'
        : 'border-rose-800/70 bg-rose-950/40 text-rose-300';

    const cardStyle =
      entry.kind === 'auto'
        ? 'bg-amber-950/20 border-amber-800/60 hover:border-amber-600/80'
        : entry.kind === 'quick'
        ? 'bg-sky-950/15 border-sky-800/50 hover:border-sky-600/80'
        : 'bg-zinc-900/85 border-zinc-700/90 hover:border-rose-700/70';

    return (
      <div
        key={entry.id}
        className={`rounded-lg border p-3 sm:p-3.5 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${cardStyle}`}
      >
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <LocationMiniThumbnail
            location={entry.location}
            isBloodMoon={entry.stats.isBloodMoon}
          />

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${badgeStyle}`}
              >
                {entry.kind === 'auto' && <Sparkles className="w-3 h-3" />}
                {entry.kind === 'quick' && <Zap className="w-3 h-3" />}
                {entry.kind === 'slot' && <Bookmark className="w-3 h-3" />}
                <span>{entry.label}</span>
              </span>
              {isLatest && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-700/70 text-emerald-300 text-[10px] font-sans font-semibold">
                  ล่าสุด
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-sans text-zinc-100 min-w-0">
              <User className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="text-zinc-400 shrink-0">ผู้เล่น:</span>
              <span className="font-semibold text-zinc-100 truncate">{playerName}</span>
            </div>

            <div className="font-mono text-xs text-amber-300 font-semibold">
              วันที่ {entry.stats.day}/{entry.stats.maxDays} · {entry.stats.timePhase}
              {entry.stats.isBloodMoon ? ' 🩸' : ''}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 shrink-0" />
                <span>บันทึกเมื่อ: {formatSavedTime(entry.savedAt)}</span>
              </span>
              <span className="text-rose-300/90 tabular-nums">
                HP {entry.stats.hp ?? 100}
              </span>
              <span className="text-sky-300/90 tabular-nums">
                สติ {entry.stats.sanity}
              </span>
              <span className="text-amber-300/90 tabular-nums">
                AP {entry.stats.ap}
              </span>
            </div>

            {entry.detailLabel && entry.kind !== 'slot' && (
              <div className="text-[11px] text-zinc-400 font-sans truncate">
                {entry.detailLabel}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 sm:flex-col sm:items-stretch sm:min-w-[126px]">
          <button
            type="button"
            onClick={() => {
              audioManager.playClick();
              onLoadSave(entry);
            }}
            className="flex-1 sm:flex-none min-h-[38px] px-4 py-1.5 bg-amber-900/80 hover:bg-amber-800 border border-amber-600/80 rounded text-xs font-semibold text-amber-100 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>โหลดเซฟนี้</span>
          </button>

          {isConfirmingDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleDelete(entry)}
                className="flex-1 min-h-[34px] px-2.5 py-1 bg-rose-900/90 hover:bg-rose-800 border border-rose-500 rounded text-[11px] font-sans font-semibold text-white transition cursor-pointer"
              >
                ยืนยันลบ
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  setPendingDeleteId(null);
                }}
                className="min-h-[34px] px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-[11px] font-sans text-zinc-300 transition cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                setPendingDeleteId(entry.id);
              }}
              className="min-h-[34px] px-3 py-1 bg-zinc-900/90 hover:bg-rose-950 border border-zinc-700 hover:border-rose-700 rounded text-[11px] font-sans text-zinc-400 hover:text-rose-200 flex items-center justify-center gap-1 transition cursor-pointer"
              title={`ลบ ${entry.label}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>ลบ</span>
            </button>
          )}
        </div>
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
        className="bg-[#121214] border border-zinc-800 w-[96vw] max-w-3xl max-h-[85dvh] sm:max-h-[88dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        {/* Header */}
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md shrink-0 gap-2">
          <div className="flex items-center space-x-2 text-amber-400 min-w-0">
            <FolderOpen className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold tracking-wider truncate">
              เลือกช่องความทรงจำ (Load Save)
            </h2>
            <span className="text-[11px] font-mono text-zinc-400 shrink-0">
              (มีเซฟ {saves.length} รายการ · 6 ช่องอิสระ)
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            aria-label="ปิดหน้าต่างเลือกช่องบันทึก"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Save List */}
        <div className="p-3 sm:p-5 space-y-5 overflow-y-auto flex-1 min-h-0">
          {systemSaves.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                บันทึกอัตโนมัติ &amp; บันทึกด่วน (Auto-Save / Quick Save)
              </h3>
              <div className="space-y-2.5">
                {systemSaves.map((entry) => renderFilledSaveCard(entry))}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-rose-400" />
                <span>ช่องบันทึกความทรงจำแบบเลือกเอง 6 ช่อง (Manual Slots 1 – 6)</span>
              </h3>
              <span className="text-[11px] text-zinc-400 font-sans">
                ช่องที่ยังไม่มีข้อมูลจะเป็นสีเทาและกดโหลดไม่ได้
              </span>
            </div>

            <div className="space-y-2.5">
              {MANUAL_SLOTS.map((slotId) => {
                const entry = slotRecordByNumber.get(slotId);
                if (entry) {
                  return renderFilledSaveCard(entry);
                }
                return (
                  <div
                    key={`empty-slot-${slotId}`}
                    className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/60 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 opacity-80"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-24 h-16 sm:w-28 sm:h-20 shrink-0 rounded border border-dashed border-zinc-800 bg-zinc-900/50 flex items-center justify-center text-[10px] font-mono text-zinc-600">
                        EMPTY
                      </div>
                      <div className="space-y-1 min-w-0">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-zinc-800 bg-zinc-900/80 text-zinc-500 text-[10px] font-mono font-bold">
                          <Bookmark className="w-3 h-3" />
                          <span>SLOT #{slotId}</span>
                        </span>
                        <div className="text-xs font-mono text-zinc-500">
                          [ช่องบันทึกว่างเปล่า / Empty Slot]
                        </div>
                        <div className="text-[11px] font-sans text-zinc-600">
                          ยังไม่มีข้อมูลบันทึกในสล็อตที่ {slotId}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled
                      className="min-h-[38px] px-4 py-1.5 bg-zinc-900 border border-zinc-800 rounded text-xs font-semibold text-zinc-500 flex items-center justify-center gap-1.5 cursor-not-allowed sm:min-w-[126px]"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>ช่องว่าง (โหลดไม่ได้)</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
