import { useEffect, useState } from 'react';
import { CGItem, EndingInfo } from '../types/game';
import {
  getHunterSprites,
  getCrowSprites,
  ProcessedHunterSprites,
  ProcessedCrowSprites,
} from '../utils/spriteProcessor';
import { X, Image, Lock, Unlock, Maximize2, Play, Trophy } from 'lucide-react';

interface CutsceneGalleryModalProps {
  cgs: CGItem[];
  endings: EndingInfo[];
  onClose: () => void;
  onSelectCG: (cg: CGItem) => void;
  onReplayCG?: (cg: CGItem) => void;
  onReplayEnding?: (ending: EndingInfo) => void;
}

interface CGPoseConfig {
  character: 'hunter' | 'crow';
  poseKey: 'guard' | 'conflict' | 'yandere' | 'combat' | 'arrogant' | 'chikage' | 'dash' | 'unmasked';
  tintClass: string;
  objectPosition: string;
  isSnowy?: boolean;
  isCrimson?: boolean;
  hideSprite?: boolean;
}

const CG_POSE_MAP: Record<string, CGPoseConfig> = {
  guard: {
    character: 'hunter',
    poseKey: 'guard',
    tintClass: 'bg-gradient-to-t from-black/85 via-black/35 to-zinc-950/60',
    objectPosition: '50% 10%',
  },
  conflict: {
    character: 'hunter',
    poseKey: 'conflict',
    tintClass: 'bg-gradient-to-t from-black/85 via-amber-950/20 to-black/60',
    objectPosition: '50% 12%',
  },
  soft: {
    character: 'hunter',
    poseKey: 'conflict',
    tintClass: 'bg-gradient-to-t from-black/80 via-slate-900/30 to-black/50',
    objectPosition: '50% 8%',
  },
  fog: {
    character: 'hunter',
    poseKey: 'guard',
    tintClass: 'bg-gradient-to-t from-black/85 via-slate-800/40 to-cyan-950/35',
    objectPosition: '50% 14%',
  },
  yandere: {
    character: 'hunter',
    poseKey: 'yandere',
    tintClass: 'bg-gradient-to-t from-black/85 via-rose-950/35 to-black/60',
    objectPosition: '50% 8%',
    isCrimson: true,
  },
  beast: {
    character: 'hunter',
    poseKey: 'combat',
    tintClass: 'bg-gradient-to-t from-black/85 via-rose-950/40 to-black/60',
    objectPosition: '50% 12%',
    isCrimson: true,
  },
  crow_balcony: {
    character: 'crow',
    poseKey: 'arrogant',
    tintClass: 'bg-gradient-to-t from-black/85 via-slate-950/30 to-sky-950/35',
    objectPosition: '50% 8%',
  },
  crow_unmasked: {
    character: 'crow',
    poseKey: 'unmasked',
    tintClass: 'bg-gradient-to-t from-black/85 via-rose-950/25 to-sky-950/45',
    objectPosition: '50% 8%',
    isSnowy: true,
  },
  hunter_4thwall: {
    character: 'hunter',
    poseKey: 'yandere',
    tintClass: 'bg-gradient-to-t from-black/90 via-rose-950/45 to-black/75',
    objectPosition: '50% 4%',
    isCrimson: true,
  },
  crow_4thwall: {
    character: 'crow',
    poseKey: 'unmasked',
    tintClass: 'bg-gradient-to-t from-black/90 via-purple-950/40 to-black/70',
    objectPosition: '50% 6%',
    isSnowy: true,
    isCrimson: true,
  },
  adella_badend: {
    character: 'hunter',
    poseKey: 'yandere',
    tintClass: 'bg-gradient-to-t from-black/70 via-rose-950/20 to-black/35',
    objectPosition: '50% 25%',
    isCrimson: true,
    hideSprite: true,
  },
  iosefka_bloodmoon: {
    character: 'hunter',
    poseKey: 'yandere',
    tintClass: 'bg-gradient-to-t from-black/75 via-purple-950/25 to-black/35',
    objectPosition: '50% 30%',
    isCrimson: true,
    hideSprite: true,
  },
};

export function CutsceneGalleryModal({
  cgs,
  endings,
  onClose,
  onSelectCG,
  onReplayCG,
  onReplayEnding,
}: CutsceneGalleryModalProps) {
  const [activeTab, setActiveTab] = useState<'cg' | 'endings'>('cg');
  const [hunterSprites, setHunterSprites] = useState<ProcessedHunterSprites | null>(null);
  const [crowSprites, setCrowSprites] = useState<ProcessedCrowSprites | null>(null);
  const [previewCG, setPreviewCG] = useState<CGItem | null>(null);

  useEffect(() => {
    let mounted = true;
    getHunterSprites().then((res) => mounted && setHunterSprites(res)).catch(() => {});
    getCrowSprites().then((res) => mounted && setCrowSprites(res)).catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const resolvePoseSrc = (cgId: string): string | null => {
    const cfg = CG_POSE_MAP[cgId] || CG_POSE_MAP.guard;
    if (cfg.character === 'crow') {
      if (!crowSprites) return null;
      if (cfg.poseKey === 'unmasked') return crowSprites.unmasked;
      if (cfg.poseKey === 'chikage') return crowSprites.chikage;
      if (cfg.poseKey === 'dash') return crowSprites.dash;
      return crowSprites.arrogant;
    }
    if (!hunterSprites) return null;
    if (cfg.poseKey === 'combat') return hunterSprites.combat;
    if (cfg.poseKey === 'yandere') return hunterSprites.yandere;
    if (cfg.poseKey === 'conflict') return hunterSprites.conflict;
    return hunterSprites.guard;
  };

  const renderCGStage = (cg: CGItem, large = false) => {
    const cfg = CG_POSE_MAP[cg.id] || CG_POSE_MAP.guard;
    const poseSrc = cfg.hideSprite ? null : resolvePoseSrc(cg.id);

    return (
      <div className="relative w-full h-full bg-[#09090b] overflow-hidden select-none">
        {/* Atmospheric Pixel Scene Backdrop (Never White Background) */}
        <img
          src={cg.imagePath}
          alt={cg.title}
          referrerPolicy="no-referrer"
          style={{
            imageRendering: 'pixelated',
            objectPosition: cfg.objectPosition,
          }}
          className={`w-full h-full ${
            cfg.hideSprite && large ? 'object-contain bg-black sm:object-cover' : 'object-cover'
          } ${
            cfg.hideSprite
              ? 'brightness-90 contrast-105'
              : cfg.isSnowy
              ? 'brightness-75 contrast-115 saturate-90'
              : 'brightness-60 contrast-110'
          }`}
        />

        {/* Dark Scrim + Mood Tint */}
        <div className={`absolute inset-0 ${cfg.tintClass}`} />

        {/* Subtle Falling Snow for Cainhurst / Unmasked CGs */}
        {cfg.isSnowy && (
          <div
            className="absolute inset-0 opacity-45 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(2px 2px at 18% 22%, #e0f2fe 80%, transparent 0), radial-gradient(2px 2px at 72% 18%, #f8fafc 80%, transparent 0), radial-gradient(2px 2px at 46% 64%, #bae6fd 80%, transparent 0), radial-gradient(2px 2px at 84% 72%, #f1f5f9 80%, transparent 0)',
              backgroundSize: '120px 120px',
            }}
          />
        )}

        {/* Crimson Glow Behind Boss/4thWall Poses */}
        {cfg.isCrimson && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(190, 18, 60, 0.35), transparent 68%)',
            }}
          />
        )}

        {/* Chroma-Keyed Single Transparent Character Pose */}
        {poseSrc && (
          <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
            <img
              src={poseSrc}
              alt={cg.title}
              draggable={false}
              style={{
                imageRendering: 'pixelated',
                objectPosition: cfg.objectPosition,
                filter: cfg.isCrimson
                  ? 'drop-shadow(0 0 18px rgba(190,18,60,0.45))'
                  : 'drop-shadow(0 10px 18px rgba(0,0,0,0.85))',
              }}
              className={
                large
                  ? 'h-[115%] w-auto max-w-none object-cover translate-y-[14%]'
                  : 'h-[155%] w-auto max-w-none object-cover translate-y-[32%]'
              }
            />
          </div>
        )}

        {/* Vignette border */}
        <div className="absolute inset-0 shadow-[inset_0_0_24px_rgba(0,0,0,0.85)] pointer-events-none" />
      </div>
    );
  };

  const unlockedCount = cgs.filter((c) => c.unlocked).length;
  const unlockedEndingsCount = endings.filter((e) => e.unlocked).length;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#121214] border border-zinc-800 w-[95vw] max-w-2xl sm:max-w-4xl max-h-[85dvh] sm:max-h-[88dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md shrink-0">
          <div className="flex items-center space-x-2 text-rose-500 min-w-0">
            <Image className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold tracking-wider truncate">
              หอศิลป์ความทรงจำ & ฉากจบ (CG {unlockedCount}/{cgs.length} · Endings {unlockedEndingsCount}/{endings.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหอศิลป์ความทรงจำ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-zinc-800 bg-zinc-950/90 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('cg')}
            className={`min-h-[44px] py-2.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === 'cg'
                ? 'border-rose-500 text-rose-300 bg-rose-950/25'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Image className="w-4 h-4" />
            <span>คัทซีนตัวละคร ({unlockedCount}/{cgs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('endings')}
            className={`min-h-[44px] py-2.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === 'endings'
                ? 'border-amber-500 text-amber-300 bg-amber-950/25'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>ฉากจบทั้งหมด ({unlockedEndingsCount}/{endings.length})</span>
          </button>
        </div>

        {activeTab === 'cg' ? (
          <div className="p-3 sm:p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 overflow-y-auto flex-1 min-h-0">
            {cgs.map((cg) => (
              <div
                key={cg.id}
                onClick={() => {
                  if (cg.unlocked) {
                    setPreviewCG(cg);
                    onSelectCG(cg);
                  }
                }}
                className={`bg-zinc-900/70 border rounded-lg p-3.5 sm:p-4 flex flex-col justify-between transition ${
                  cg.unlocked
                    ? 'border-zinc-800 hover:border-rose-700/80 cursor-pointer group'
                    : 'border-zinc-900 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase px-2 py-0.5 bg-zinc-800 rounded text-zinc-400">
                    {cg.type === 'ending' ? 'ฉากจบพิเศษ' : 'คัทซีนตัวละคร'}
                  </span>
                  {cg.unlocked ? (
                    <Unlock className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Lock className="w-4 h-4 text-zinc-600" />
                  )}
                </div>

                {/* Single-Pose Transparent Cutout over Dark Scene Backdrop */}
                <div className="my-2 flex items-center justify-center bg-zinc-950 h-36 sm:h-40 rounded border border-zinc-800/80 overflow-hidden relative">
                  {cg.unlocked ? (
                    <>
                      {renderCGStage(cg, false)}
                      <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/75 border border-zinc-700/80 rounded text-[10px] font-mono text-zinc-300 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition">
                        <Maximize2 className="w-3 h-3" />
                        <span>ดูภาพใหญ่</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-zinc-600 space-y-1">
                      <Lock className="w-6 h-6" />
                      <span className="text-xs font-mono">?????</span>
                    </div>
                  )}
                </div>

                <div>
                  <h3
                    className={`font-semibold text-sm mb-1 ${
                      cg.unlocked ? 'text-zinc-100 group-hover:text-rose-400' : 'text-zinc-500'
                    }`}
                  >
                    {cg.unlocked ? cg.title : '?????????'}
                  </h3>
                  <p className="text-xs text-zinc-400 font-sans line-clamp-2">
                    {cg.unlocked ? cg.description : '?????????????????????????????????'}
                  </p>
                  {cg.unlocked && onReplayCG && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onReplayCG(cg);
                      }}
                      className="mt-2.5 w-full py-1.5 text-xs font-bold bg-rose-950/70 hover:bg-rose-900 border border-rose-700/70 text-rose-100 rounded flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>เล่นฉากนี้ซ้ำ</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto flex-1 min-h-0">
            {endings.map((ending) => (
              <div
                key={ending.id}
                className={`border rounded-lg p-4 flex flex-col justify-between gap-2.5 ${
                  ending.unlocked
                    ? 'bg-zinc-900/80 border-amber-800/60'
                    : 'bg-zinc-950/60 border-zinc-900 opacity-55'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-mono text-amber-400 font-bold">
                      Ending #{ending.id}
                    </span>
                    {ending.unlocked ? (
                      <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-zinc-600" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-zinc-100">
                    {ending.unlocked ? ending.title : 'ยังไม่ปลดล็อกฉากจบนี้'}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                    {ending.unlocked ? ending.subtitle : 'เก็บค่าความสัมพันธ์และธงเหตุการณ์เพื่อปลดล็อก'}
                  </p>
                </div>
                {ending.unlocked && onReplayEnding && (
                  <button
                    type="button"
                    onClick={() => onReplayEnding(ending)}
                    className="w-full py-1.5 text-xs font-bold bg-amber-950/75 hover:bg-amber-900 border border-amber-600/70 text-amber-100 rounded flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>เล่นฉากนี้ซ้ำ</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="p-3 sm:p-4 bg-zinc-900/80 border-t border-zinc-800 text-center text-xs text-zinc-500 font-mono">
          {activeTab === 'cg'
            ? 'คลิกภาพคัทซีนที่ปลดล็อกเพื่อขยายชม หรือกด "เล่นฉากนี้ซ้ำ" เพื่อย้อนกลับไปชมเหตุการณ์'
            : 'ฉากจบที่ปลดล็อกแล้วสามารถกด "เล่นฉากนี้ซ้ำ" ได้ตลอดเวลาโดยไม่กระทบความคืบหน้าปัจจุบัน'}
        </div>
      </div>

      {/* Fullscreen Single-Pose CG Lightbox Preview */}
      {previewCG && (
        <div
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 animate-fadeIn"
          onClick={() => setPreviewCG(null)}
        >
          <div
            className="bg-[#0e0e11] border border-rose-900/70 rounded-lg max-w-3xl w-full max-h-[85dvh] sm:max-h-[90dvh] overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-50 flex items-center justify-between px-4 py-2.5 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-md shrink-0">
              <h3 className="text-sm sm:text-base font-bold text-rose-400 truncate pr-2">{previewCG.title}</h3>
              <button
                type="button"
                onClick={() => setPreviewCG(null)}
                aria-label="ปิดภาพตัวอย่าง"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer shrink-0 -mr-1.5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
              <div className="relative w-full h-[46dvh] sm:h-[58dvh] shrink-0 bg-black overflow-hidden">
                {renderCGStage(previewCG, true)}
              </div>
              <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
                  {previewCG.description}
                </p>
                {onReplayCG && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = previewCG;
                      setPreviewCG(null);
                      onReplayCG(target);
                    }}
                    className="shrink-0 min-h-[44px] px-4 py-2 text-xs font-bold bg-rose-900 hover:bg-rose-800 border border-rose-500/70 text-white rounded flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>เล่นฉากนี้ซ้ำ</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
