import { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Image,
  Play,
  ShieldAlert,
  KeyRound,
  Upload,
  Clock,
  Volume2,
  VolumeX,
  RotateCcw,
  AlertTriangle,
  FolderOpen,
} from 'lucide-react';
import {
  decodeSaveCode,
  getAllExistingSaves,
  loadCrossRunMemory,
  GlobalCrossRunMemory,
  UnifiedSaveRecord,
} from '../utils/saveSystem';
import { GameStats, LocationType, CompanionId } from '../types/game';
import { audioManager } from './AudioController';
import { LOCATION_BG_MAP } from './LocationBackground';
import { preloadCoreGameAssets } from '../utils/spriteProcessor';
import { TitleLoadSaveModal } from './TitleLoadSaveModal';
import { ENDINGS_DATA } from '../data/gameData';

interface TitleScreenProps {
  onStartGame: () => void;
  onOpenGallery: () => void;
  onOpenEndings: () => void;
  onLoadSavedState: (
    stats: GameStats,
    unlockedEndingIds: number[],
    code?: string,
    location?: LocationType,
    activeCompanion?: CompanionId
  ) => void;
  onTrueReset: () => void;
}

export function TitleScreen({
  onStartGame,
  onOpenGallery,
  onOpenEndings,
  onLoadSavedState,
  onTrueReset,
}: TitleScreenProps) {
  const [saveCodeInput, setSaveCodeInput] = useState('');
  const [saveCodeError, setSaveCodeError] = useState('');
  const [existingSaves, setExistingSaves] = useState<UnifiedSaveRecord[]>(() =>
    getAllExistingSaves()
  );
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [crossRunMemory, setCrossRunMemory] = useState<GlobalCrossRunMemory>(() =>
    loadCrossRunMemory()
  );
  const [showTrueResetModal, setShowTrueResetModal] = useState(false);
  const [resetDoneNotice, setResetDoneNotice] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => audioManager.isMutedState());
  const [bgmVolume, setBgmVolume] = useState<number>(() => audioManager.getBgmVolumePercent());

  const latestSave = existingSaves.length > 0 ? existingSaves[0] : null;
  const hasAnySave = existingSaves.length > 0;

  const refreshSaves = useCallback(() => {
    const nextSaves = getAllExistingSaves();
    setExistingSaves(nextSaves);
    if (nextSaves.length === 0) {
      setShowLoadModal(false);
    }
    return nextSaves;
  }, []);

  useEffect(() => {
    audioManager.setMusicTheme('cell_yharnam');
    const saves = refreshSaves();
    const newest = saves[0];
    setCrossRunMemory(loadCrossRunMemory());

    const savedLocSrc =
      newest?.location && LOCATION_BG_MAP[newest.location]?.src
        ? LOCATION_BG_MAP[newest.location].src
        : undefined;

    void preloadCoreGameAssets(
      [
        LOCATION_BG_MAP.garden.src,
        LOCATION_BG_MAP.oedon_chapel.src,
        LOCATION_BG_MAP.alleys.src,
        LOCATION_BG_MAP.church_altar.src,
      ],
      savedLocSrc
    );

    const onStorageChange = () => {
      refreshSaves();
    };
    window.addEventListener('storage', onStorageChange);
    return () => {
      window.removeEventListener('storage', onStorageChange);
    };
  }, [refreshSaves]);

  const handleToggleAudio = () => {
    const nextMuted = audioManager.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleStart = () => {
    audioManager.unlockAndStartAmbience();
    audioManager.playClick();
    onStartGame();
  };

  const handleLoadSaveRecord = (entry: UnifiedSaveRecord) => {
    audioManager.unlockAndStartAmbience();
    audioManager.playClick();
    setShowLoadModal(false);
    onLoadSavedState(
      entry.stats,
      entry.unlockedEndingIds,
      entry.saveCode,
      entry.location || 'cell',
      entry.activeCompanion || 'hunter'
    );
  };

  const handleContinueLatestSave = () => {
    if (latestSave) {
      handleLoadSaveRecord(latestSave);
    }
  };

  const handleLoadByCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveCodeInput.trim()) return;

    const decoded = decodeSaveCode(saveCodeInput);
    if (!decoded) {
      setSaveCodeError('รหัสเซฟไม่ถูกต้อง (ต้องเป็น 6 ตัวอักษร เช่น 7K9-M2A)');
      return;
    }

    audioManager.unlockAndStartAmbience();
    audioManager.playSuccessChime();
    setSaveCodeError('');
    onLoadSavedState(decoded.stats, decoded.unlockedEndingIds, saveCodeInput.toUpperCase());
  };

  return (
    <div className="relative w-full h-[100dvh] bg-[#09090b] text-[#f4f4f5] flex flex-col items-center justify-between overflow-y-auto select-none font-serif">
      {/* Clean Gothic Obsidian & Crimson Canvas */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_40%,#3b1a22,#09090b_80%)] pointer-events-none"></div>

      {/* Top Header Controls */}
      <div className="relative z-10 w-full max-w-6xl p-3 sm:p-6 flex justify-between items-center gap-2">
        <div className="flex items-center space-x-1.5 sm:space-x-2 text-[#881337] font-semibold tracking-wider sm:tracking-widest text-[10px] sm:text-sm uppercase border border-[#881337]/40 px-2 sm:px-2.5 py-1 bg-[#09090b]/80 backdrop-blur-sm min-w-0">
          <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">Gothic Visual Novel & Cosmic Horror</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1 rounded border bg-[#0e0a0d]/90 border-amber-800/60 shadow-inner transition ${
              isMuted ? 'opacity-55' : 'opacity-100'
            }`}
            title={`ระดับเสียงเพลงประกอบ (BGM): ${bgmVolume}%`}
          >
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={bgmVolume}
              aria-label="ระดับเสียงเพลงประกอบ BGM"
              onChange={(e) => {
                const nextVol = audioManager.setBgmVolumePercent(Number(e.target.value));
                setBgmVolume(nextVol);
              }}
              className="w-14 sm:w-20 md:w-24 h-1.5 rounded-lg appearance-none cursor-pointer bg-gradient-to-r from-[#881337] via-rose-800 to-amber-500/80 accent-amber-400"
            />
            <span className="text-[10px] sm:text-[11px] font-mono text-amber-300 w-7 sm:w-8 text-right tabular-nums">
              {bgmVolume}%
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleAudio}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded border text-xs font-mono transition cursor-pointer ${
              isMuted
                ? 'bg-zinc-900/90 border-zinc-700 text-zinc-400 hover:text-zinc-200'
                : 'bg-rose-950/70 border-rose-700 text-rose-200 hover:bg-rose-900/80'
            }`}
            title="เปิด / ปิดเสียงเพลงธีม Dark Gothic Waltz & Dark Yandere Obsession และเอฟเฟกต์"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isMuted ? 'ปิดเสียง' : 'เปิดเสียง'}</span>
          </button>
        </div>
      </div>

      {/* Center Title Lockup */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-3xl my-auto py-3">
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-100 drop-shadow-[0_4px_14px_rgba(136,19,55,0.65)] mb-4">
          Blood &amp; Lumenflower
        </h1>
        <p className="text-xs sm:text-sm md:text-base text-zinc-300/90 leading-relaxed max-w-xl mb-6 font-serif italic">
          ท่ามกลางรัตติกาลแห่งยาร์นัมที่ไร้รุ่งสาง... โลหิตต้องสาปในกายเจ้า คือพันธนาการเดียวที่ดึงดูดทั้งนักล่าผู้เย็นชาและขุนนางวิปลาสให้มาสยบแทบเท้า
        </p>

        {/* Primary Start / Continue / Load Save Buttons */}
        <div
          className={`flex flex-col items-center justify-center gap-3 w-full ${
            hasAnySave ? 'max-w-2xl' : 'max-w-md'
          }`}
        >
          {hasAnySave && latestSave && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
              <button
                type="button"
                onClick={handleContinueLatestSave}
                className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 bg-amber-950/85 hover:bg-amber-900 border border-amber-600/80 text-amber-100 font-semibold tracking-wide text-xs sm:text-sm rounded shadow-[0_0_18px_rgba(245,158,11,0.3)] transition duration-300 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  เล่นต่อจากเซฟล่าสุด (Continue · วันที่ {latestSave.stats.day} · {latestSave.stats.timePhase})
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  refreshSaves();
                  setShowLoadModal(true);
                }}
                className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 bg-zinc-900/90 hover:bg-zinc-800 border border-amber-700/60 hover:border-amber-500 text-amber-200 font-semibold tracking-wide text-xs sm:text-sm rounded transition duration-300 flex items-center justify-center space-x-2 cursor-pointer shrink-0"
              >
                <FolderOpen className="w-4 h-4 text-amber-400 shrink-0" />
                <span>เลือกช่องความทรงจำ (Load Save)</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleStart}
            className="w-full sm:w-auto min-h-[46px] px-8 py-3 bg-[#881337] hover:bg-rose-800 text-zinc-100 font-semibold tracking-wider text-xs sm:text-sm uppercase rounded shadow-[0_0_20px_rgba(136,19,55,0.5)] transition duration-300 flex items-center justify-center space-x-2 border border-rose-900/60 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>เริ่มเกมใหม่ (New Game)</span>
          </button>
        </div>

        {/* Short 6-Character Save Code Input Box */}
        <form
          onSubmit={handleLoadByCode}
          className="mt-5 w-full max-w-md bg-zinc-950/80 border border-zinc-800 rounded-lg p-3 space-y-2"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span className="flex items-center space-x-1">
              <KeyRound className="w-3.5 h-3.5 text-rose-500" />
              <span>ใส่รหัสเล่นต่อข้ามเครื่อง (Save Code 6 หลัก):</span>
            </span>
            <span className="text-zinc-600">ไม่ต้องล็อกอิน</span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={saveCodeInput}
              onChange={(e) => {
                setSaveCodeInput(e.target.value.toUpperCase());
                setSaveCodeError('');
              }}
              placeholder="เช่น 7K9-M2A"
              maxLength={7}
              className="flex-1 min-h-[42px] px-3 bg-zinc-900 border border-zinc-700 focus:border-rose-500 rounded text-center font-mono text-sm tracking-[0.2em] text-amber-300 uppercase outline-none"
            />
            <button
              type="submit"
              className="min-h-[42px] px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600 rounded text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>โหลด</span>
            </button>
          </div>

          <p className="text-[10px] sm:text-[11px] text-amber-200/75 font-sans text-left leading-snug">
            หมายเหตุ: รหัส 6 หลักเป็น <span className="font-semibold text-amber-300">รหัสแบบย่อ</span> เก็บเฉพาะวัน ช่วงเวลา ค่าความสัมพันธ์หลัก และฉากจบเด่น (ไม่รวมไอเทม สถานที่ปัจจุบัน หรือตัวละครที่อยู่ด้วย)
          </p>

          {saveCodeError && (
            <p className="text-[11px] text-rose-400 font-sans text-left">{saveCodeError}</p>
          )}
        </form>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          <button
            onClick={onOpenGallery}
            className="min-h-[40px] flex items-center space-x-2 px-3.5 py-2 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs uppercase tracking-wider rounded transition cursor-pointer"
          >
            <Image className="w-4 h-4 text-rose-700" />
            <span>หอศิลป์ความทรงจำ (CG Gallery)</span>
          </button>
          <button
            onClick={onOpenEndings}
            className="min-h-[40px] flex items-center space-x-2 px-3.5 py-2 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs uppercase tracking-wider rounded transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-amber-600" />
            <span>บันทึกฉากจบทั้ง {ENDINGS_DATA.length} (Endings Codex)</span>
          </button>
        </div>
      </div>

      {/* Footer Info + Bottom-Right True Reset */}
      <div className="relative z-10 w-full p-2.5 sm:px-6 sm:py-3.5 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] sm:text-xs text-zinc-500 font-mono">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 tracking-wider">
          <span>BLOOD &amp; LUMENFLOWER</span>
          {resetDoneNotice && (
            <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-700/70 text-emerald-200 text-[10px]">
              ล้างความทรงจำทั้งหมดเรียบร้อยแล้ว
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            audioManager.playClick();
            setShowTrueResetModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-950/90 hover:bg-rose-950/70 border border-zinc-800 hover:border-rose-700/80 text-zinc-400 hover:text-rose-200 transition cursor-pointer text-[11px]"
          title="ลบความทรงจำข้ามรอบเล่น ฉากจบ และเซฟทั้งหมดให้เหมือนเริ่มเล่นครั้งแรก"
        >
          <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
          <span>ล้างความทรงจำทั้งหมด (True Reset)</span>
        </button>
      </div>

      {/* True Reset Confirmation Modal */}
      {showTrueResetModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              audioManager.playClick();
              setShowTrueResetModal(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 font-serif"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121014] border border-rose-800/80 rounded-xl max-w-md w-full max-h-[85dvh] overflow-y-auto p-5 sm:p-6 shadow-[0_0_40px_rgba(159,18,57,0.35)] space-y-4 text-zinc-200"
          >
            <div className="flex items-center gap-2.5 text-rose-400 border-b border-zinc-800 pb-3">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-bold text-rose-100">
                ยืนยันการล้างความทรงจำทั้งหมด (True Reset)
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
              การดำเนินการนี้จะลบ <span className="text-rose-300 font-semibold">ความทรงจำข้ามรอบเล่นทั้งหมด, ฉากจบทั้ง {ENDINGS_DATA.length} แบบ, หอศิลป์ CG และไฟล์เซฟทุกช่อง</span> อย่างถาวร เพื่อให้โลกกลับสู่ความขาวสะอาดเหมือนเริ่มเล่นครั้งแรก 100%
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  setShowTrueResetModal(false);
                }}
                className="min-h-[44px] px-4 py-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-sans text-zinc-300 transition cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playClick();
                  onTrueReset();
                  setExistingSaves([]);
                  setShowLoadModal(false);
                  setCrossRunMemory(loadCrossRunMemory());
                  setSaveCodeInput('');
                  setSaveCodeError('');
                  setShowTrueResetModal(false);
                  setResetDoneNotice(true);
                  window.setTimeout(() => setResetDoneNotice(false), 4500);
                }}
                className="min-h-[44px] px-4 py-2 rounded bg-[#881337] hover:bg-rose-700 border border-rose-500 text-xs font-sans font-semibold text-white transition cursor-pointer"
              >
                ยืนยันลบความทรงจำทั้งหมด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Title Screen Load Save Modal */}
      {showLoadModal && hasAnySave && (
        <TitleLoadSaveModal
          saves={existingSaves}
          onLoadSave={handleLoadSaveRecord}
          onSavesChanged={() => refreshSaves()}
          onClose={() => setShowLoadModal(false)}
        />
      )}
    </div>
  );
}
