import React, { useState } from 'react';
import {
  X,
  Save,
  Copy,
  Check,
  Upload,
  KeyRound,
  Trash2,
  FolderOpen,
  Clock,
  Sparkles,
  Zap,
  Bookmark,
  User,
} from 'lucide-react';
import {
  encodeSaveCode,
  decodeSaveCode,
  saveGameToLocalStorage,
  getAllSaveSlots,
  saveToSlot,
  deleteSaveSlot,
  loadAutoSaveFromLocalStorage,
  quickSaveGame,
  quickLoadGame,
  SaveSlotEntry,
  AutoSaveBundle,
} from '../utils/saveSystem';
import { GameStats, EndingInfo, LocationType, CompanionId } from '../types/game';
import { LOCATION_BG_MAP } from './LocationBackground';

interface SaveLoadModalProps {
  stats: GameStats;
  endings: EndingInfo[];
  currentLocation: LocationType;
  activeCompanion: CompanionId;
  onLoadDecoded: (
    stats: GameStats,
    unlockedEndingIds: number[],
    code: string,
    location?: LocationType,
    companion?: CompanionId
  ) => void;
  onSaveLocal: (code: string) => void;
  onClose: () => void;
}

const MANUAL_SLOTS = [1, 2, 3, 4, 5, 6] as const;

function formatSavedTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('th-TH', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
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

export function SaveLoadModal({
  stats,
  endings,
  currentLocation,
  activeCompanion,
  onLoadDecoded,
  onSaveLocal,
  onClose,
}: SaveLoadModalProps) {
  const currentCode = encodeSaveCode(stats, endings);
  const [activeTab, setActiveTab] = useState<'save' | 'load'>('save');
  const [slots, setSlots] = useState<Record<number, SaveSlotEntry>>(() => getAllSaveSlots());
  const [autoSave, setAutoSave] = useState<AutoSaveBundle | null>(() =>
    loadAutoSaveFromLocalStorage()
  );
  const [quickSave, setQuickSave] = useState<SaveSlotEntry | null>(() => quickLoadGame());
  const [inputCode, setInputCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCopy = () => {
    navigator.clipboard?.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveSlot = (slotId: number) => {
    const saved = saveToSlot(slotId, stats, endings, currentLocation, activeCompanion);
    setSlots(getAllSaveSlots());
    onSaveLocal(`ช่อง #${slotId} (${saved.saveCode})`);
  };

  const handleLoadSlot = (entry: SaveSlotEntry) => {
    onLoadDecoded(
      entry.stats,
      entry.unlockedEndingIds,
      `ช่อง #${entry.slotId} (${entry.saveCode})`,
      entry.location,
      entry.activeCompanion
    );
  };

  const handleDeleteSlot = (slotId: number) => {
    deleteSaveSlot(slotId);
    setSlots(getAllSaveSlots());
  };

  const handleLoadAutoSave = () => {
    if (!autoSave) return;
    onLoadDecoded(
      autoSave.stats,
      [],
      autoSave.reasonLabel ? `Auto-Save: ${autoSave.reasonLabel}` : `Auto-Save (${autoSave.saveCode})`,
      autoSave.location || 'cell',
      autoSave.activeCompanion || 'hunter'
    );
  };

  const handleLoadQuickSave = () => {
    if (!quickSave) return;
    onLoadDecoded(
      quickSave.stats,
      quickSave.unlockedEndingIds,
      `Quick Save (${quickSave.saveCode})`,
      quickSave.location,
      quickSave.activeCompanion
    );
  };

  const handleManualAutoSaveLocal = () => {
    const savedCode = saveGameToLocalStorage(
      stats,
      endings,
      currentLocation,
      activeCompanion,
      'บันทึกอัตโนมัติโดยผู้เล่น'
    );
    setAutoSave(loadAutoSaveFromLocalStorage());
    onSaveLocal(`Auto-Save (${savedCode})`);
  };

  const handleManualQuickSave = () => {
    const saved = quickSaveGame(stats, endings, currentLocation, activeCompanion);
    setQuickSave(quickLoadGame());
    onSaveLocal(`Quick Save (${saved.saveCode})`);
  };

  const handleLoadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const decoded = decodeSaveCode(inputCode);
    if (!decoded) {
      setErrorMsg('รหัสเซฟไม่ถูกต้อง (ต้องเป็นตัวอักษรและตัวเลข 6 หลัก เช่น 7K9-M2A)');
      return;
    }
    setErrorMsg('');
    onLoadDecoded(decoded.stats, decoded.unlockedEndingIds, inputCode.toUpperCase());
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
        className="bg-[#121214] border border-zinc-800 w-[96vw] max-w-3xl max-h-[85dvh] sm:max-h-[90dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        {/* Header */}
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md shrink-0 gap-2">
          <div className="flex items-center space-x-2 text-rose-500 min-w-0">
            <Save className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold tracking-wider truncate">
              บันทึกและโหลดความทรงจำ 6 ช่อง (Save / Load)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างบันทึกเกม"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Save / Load Mode Switcher */}
        <div className="px-3 sm:px-5 pt-3 pb-2 border-b border-zinc-800/80 bg-zinc-950/70 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('save')}
            className={`flex-1 min-h-[40px] px-3 py-2 rounded-md border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
              activeTab === 'save'
                ? 'bg-[#881337] border-rose-500 text-white shadow-[0_0_16px_rgba(136,19,55,0.45)]'
                : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>หน้าต่างบันทึก (Save)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('load')}
            className={`flex-1 min-h-[40px] px-3 py-2 rounded-md border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
              activeTab === 'load'
                ? 'bg-amber-900/85 border-amber-500 text-amber-50 shadow-[0_0_16px_rgba(217,119,6,0.35)]'
                : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <FolderOpen className="w-4 h-4 shrink-0" />
            <span>หน้าต่างโหลด (Load)</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-5 space-y-5 overflow-y-auto flex-1 min-h-0">
          {/* Separate System Slots: Auto-Save & Quick Save */}
          <div className="space-y-2">
            <h3 className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-zinc-400">
              ช่องบันทึกพิเศษ (แยกจากสล็อตอิสระ 1–6)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Auto-Save Card */}
              <div className="bg-amber-950/20 border border-amber-800/60 rounded-lg p-3 flex flex-col justify-between gap-2.5">
                <div className="flex items-center justify-between text-xs font-mono border-b border-amber-900/40 pb-1.5">
                  <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Save</span>
                  </span>
                  {autoSave ? (
                    <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatSavedTime(autoSave.savedAt)}</span>
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-500">[ช่องบันทึกว่างเปล่า / Empty Slot]</span>
                  )}
                </div>

                {autoSave ? (
                  <div className="flex items-center gap-2.5">
                    <LocationMiniThumbnail
                      location={autoSave.location || 'cell'}
                      isBloodMoon={autoSave.stats.isBloodMoon}
                    />
                    <div className="flex-1 min-w-0 space-y-0.5 text-[11px]">
                      <div className="font-mono font-bold text-amber-200 truncate">
                        วันที่ {autoSave.stats.day}/{autoSave.stats.maxDays} · {autoSave.stats.timePhase}
                      </div>
                      <div className="font-mono text-zinc-300">
                        HP {autoSave.stats.hp ?? 100} · สติ {autoSave.stats.sanity} · AP {autoSave.stats.ap}
                      </div>
                      {autoSave.reasonLabel && (
                        <div className="text-[10px] text-amber-200/80 font-sans truncate">
                          {autoSave.reasonLabel}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="py-3 text-center text-xs text-zinc-500 font-sans">
                    [ช่องบันทึกว่างเปล่า / Empty Slot]
                  </div>
                )}

                {activeTab === 'save' ? (
                  <button
                    type="button"
                    onClick={handleManualAutoSaveLocal}
                    className="w-full min-h-[34px] px-3 py-1 bg-amber-950/70 hover:bg-amber-900/80 border border-amber-700/70 rounded text-[11px] font-semibold text-amber-100 transition cursor-pointer"
                  >
                    อัปเดต Auto-Save ตอนนี้
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!autoSave}
                    onClick={handleLoadAutoSave}
                    className={`w-full min-h-[34px] px-3 py-1 rounded text-[11px] font-semibold border flex items-center justify-center gap-1.5 transition ${
                      autoSave
                        ? 'bg-amber-900/75 hover:bg-amber-800 border-amber-700 text-amber-100 cursor-pointer'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>{autoSave ? 'โหลด Auto-Save' : 'ไม่สามารถโหลดได้ (ช่องว่าง)'}</span>
                  </button>
                )}
              </div>

              {/* Quick Save Card */}
              <div className="bg-sky-950/15 border border-sky-800/50 rounded-lg p-3 flex flex-col justify-between gap-2.5">
                <div className="flex items-center justify-between text-xs font-mono border-b border-sky-900/40 pb-1.5">
                  <span className="flex items-center gap-1.5 text-sky-300 font-bold">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Quick Save</span>
                  </span>
                  {quickSave ? (
                    <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatSavedTime(quickSave.savedAt)}</span>
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-500">[ช่องบันทึกว่างเปล่า / Empty Slot]</span>
                  )}
                </div>

                {quickSave ? (
                  <div className="flex items-center gap-2.5">
                    <LocationMiniThumbnail
                      location={quickSave.location || 'cell'}
                      isBloodMoon={quickSave.stats.isBloodMoon}
                    />
                    <div className="flex-1 min-w-0 space-y-0.5 text-[11px]">
                      <div className="font-mono font-bold text-sky-200 truncate">
                        วันที่ {quickSave.stats.day}/{quickSave.stats.maxDays} · {quickSave.stats.timePhase}
                      </div>
                      <div className="font-mono text-zinc-300">
                        HP {quickSave.stats.hp ?? 100} · สติ {quickSave.stats.sanity} · AP {quickSave.stats.ap}
                      </div>
                      <div className="text-[10px] text-sky-200/80 font-sans truncate">
                        บันทึกด่วนแยกต่างหากจากสล็อตหลัก
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-3 text-center text-xs text-zinc-500 font-sans">
                    [ช่องบันทึกว่างเปล่า / Empty Slot]
                  </div>
                )}

                {activeTab === 'save' ? (
                  <button
                    type="button"
                    onClick={handleManualQuickSave}
                    className="w-full min-h-[34px] px-3 py-1 bg-sky-950/75 hover:bg-sky-900/80 border border-sky-700/70 rounded text-[11px] font-semibold text-sky-100 transition cursor-pointer"
                  >
                    บันทึก Quick Save ตอนนี้
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!quickSave}
                    onClick={handleLoadQuickSave}
                    className={`w-full min-h-[34px] px-3 py-1 rounded text-[11px] font-semibold border flex items-center justify-center gap-1.5 transition ${
                      quickSave
                        ? 'bg-sky-900/75 hover:bg-sky-800 border-sky-700 text-sky-100 cursor-pointer'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>{quickSave ? 'โหลด Quick Save' : 'ไม่สามารถโหลดได้ (ช่องว่าง)'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 6 Independent Manual Save Slots (Slot 1 - Slot 6) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-rose-400" />
                <span>ช่องบันทึกความทรงจำแบบเลือกเอง 6 ช่อง (Manual Slots 1 – 6)</span>
              </h3>
              <span className="text-[11px] text-zinc-400 font-sans">
                {activeTab === 'save'
                  ? 'กดบันทึกได้ทั้งช่องว่างและบันทึกทับช่องเดิม'
                  : 'ช่องที่ยังไม่มีข้อมูลจะเป็นสีเทาและกดโหลดไม่ได้'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MANUAL_SLOTS.map((slotId) => {
                const entry = slots[slotId];
                const playerName = entry?.stats.playerName?.trim() || 'ยังไม่ระบุนาม';
                return (
                  <div
                    key={slotId}
                    className={`rounded-lg border p-3 flex flex-col justify-between gap-2.5 ${
                      entry
                        ? 'bg-zinc-900/85 border-zinc-700/90'
                        : 'bg-zinc-950/65 border-zinc-800/80 border-dashed'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono border-b border-zinc-800/70 pb-1.5">
                      <span className="font-bold text-rose-400">SLOT #{slotId}</span>
                      {entry ? (
                        <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{formatSavedTime(entry.savedAt)}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-zinc-500">
                          [ช่องบันทึกว่างเปล่า / Empty Slot]
                        </span>
                      )}
                    </div>

                    {entry ? (
                      <div className="flex items-start gap-2.5">
                        <LocationMiniThumbnail
                          location={entry.location}
                          isBloodMoon={entry.stats.isBloodMoon}
                        />
                        <div className="flex-1 min-w-0 space-y-1 text-[11px]">
                          <div className="flex items-center gap-1 text-[11px] font-sans text-zinc-200 truncate">
                            <User className="w-3 h-3 text-rose-400 shrink-0" />
                            <span className="truncate">{playerName}</span>
                          </div>
                          <div className="font-mono font-bold text-amber-300 truncate">
                            วันที่ {entry.stats.day}/{entry.stats.maxDays} · {entry.stats.timePhase}
                            {entry.stats.isBloodMoon ? ' 🩸' : ''}
                          </div>
                          <div className="font-mono text-zinc-300 flex flex-wrap gap-x-2 gap-y-0.5 tabular-nums">
                            <span className="text-rose-300">HP {entry.stats.hp ?? 100}</span>
                            <span className="text-sky-300">สติ {entry.stats.sanity}</span>
                            <span className="text-amber-300">AP {entry.stats.ap}</span>
                          </div>
                          <div className="font-mono text-[10px] text-zinc-400 flex flex-wrap gap-x-2 gap-y-0.5">
                            <span>Hunter ผูกพัน {entry.stats.intimacy}</span>
                            <span>Crow ลุ่มหลง {entry.stats.crowAffinity}</span>
                            {((entry.stats.hunterAwareness ?? 0) > 0 ||
                              (entry.stats.crowAwareness ?? 0) > 0) && (
                              <span className="text-violet-300">
                                ??? {Math.max(entry.stats.hunterAwareness ?? 0, entry.stats.crowAwareness ?? 0)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-5 px-2 rounded border border-dashed border-zinc-800/80 bg-zinc-950/50 text-center space-y-1">
                        <div className="text-xs font-mono text-zinc-500">
                          [ช่องบันทึกว่างเปล่า / Empty Slot]
                        </div>
                        <div className="text-[11px] font-sans text-zinc-600">
                          {activeTab === 'save'
                            ? 'พร้อมบันทึกความทรงจำลงในช่องนี้'
                            : 'ยังไม่มีข้อมูลบันทึกสำหรับโหลด'}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 pt-1">
                      {activeTab === 'save' ? (
                        <button
                          type="button"
                          onClick={() => handleSaveSlot(slotId)}
                          className="flex-1 min-h-[36px] px-2.5 py-1 bg-[#881337]/80 hover:bg-[#881337] border border-rose-700/80 rounded text-[11px] font-semibold text-zinc-100 flex items-center justify-center gap-1 transition cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{entry ? 'บันทึกทับช่องนี้' : 'บันทึกความทรงจำช่องนี้'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!entry}
                          onClick={() => entry && handleLoadSlot(entry)}
                          className={`flex-1 min-h-[36px] px-2.5 py-1 rounded text-[11px] font-semibold border flex items-center justify-center gap-1 transition ${
                            entry
                              ? 'bg-amber-900/80 hover:bg-amber-800 border-amber-700 text-amber-100 cursor-pointer'
                              : 'bg-zinc-900/90 border-zinc-800 text-zinc-500 cursor-not-allowed opacity-70'
                          }`}
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>{entry ? 'โหลดความทรงจำช่องนี้' : 'ช่องว่าง (กดโหลดไม่ได้)'}</span>
                        </button>
                      )}
                      {entry && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slotId)}
                          className="min-h-[36px] px-2.5 py-1 bg-zinc-900 hover:bg-rose-950 border border-zinc-700 hover:border-rose-700 rounded text-zinc-400 hover:text-rose-300 transition cursor-pointer"
                          title="ลบเซฟช่องนี้"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current 6-Char Save Code & Cross-Device Load */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
            <div className="bg-zinc-950/90 border border-rose-900/40 rounded-lg p-3.5 space-y-2.5 text-center">
              <div className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 flex items-center justify-center space-x-1.5">
                <KeyRound className="w-3.5 h-3.5 text-rose-500" />
                <span>รหัสเซฟสั้น 6 หลัก (ข้ามเครื่อง)</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <span className="text-xl font-mono font-bold tracking-[0.2em] text-amber-400 bg-zinc-900 px-3 py-1.5 rounded border border-zinc-800 select-all">
                  {currentCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[38px] px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-xs text-zinc-200 flex items-center space-x-1 transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">คัดลอก</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>คัดลอก</span>
                    </>
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={handleManualAutoSaveLocal}
                className="w-full min-h-[36px] py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 rounded text-xs font-semibold transition cursor-pointer"
              >
                อัปเดต Auto-Save ลงเบราว์เซอร์ทันที
              </button>
            </div>

            <form
              onSubmit={handleLoadSubmit}
              className="bg-zinc-900/70 border border-zinc-800 rounded-lg p-3.5 space-y-2.5 flex flex-col justify-between"
            >
              <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-300">
                ใส่รหัสเซฟ 6 หลักเพื่อโหลดเกม
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  placeholder="เช่น 7K9-M2A"
                  maxLength={7}
                  className="flex-1 min-h-[38px] px-3 py-1.5 bg-zinc-950 border border-zinc-700 focus:border-rose-500 rounded text-center font-mono text-sm tracking-[0.15em] text-amber-300 uppercase outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[38px] px-4 py-1.5 bg-amber-900/80 hover:bg-amber-800 text-amber-100 border border-amber-700 rounded text-xs font-semibold flex items-center justify-center space-x-1 transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>โหลด</span>
                </button>
              </div>
              {errorMsg ? (
                <p className="text-[11px] text-rose-400 font-sans">{errorMsg}</p>
              ) : (
                <p className="text-[11px] text-amber-200/75 font-sans leading-snug">
                  รหัสแบบย่อ: เก็บเฉพาะวัน ช่วงเวลา ค่าความสัมพันธ์หลัก และฉากจบเด่น (ไม่รวมไอเทม สถานที่ปัจจุบัน หรือตัวละครที่อยู่ด้วย) — แนะนำใช้ช่องเซฟ 1–6 เพื่อเก็บครบทุกค่า
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
