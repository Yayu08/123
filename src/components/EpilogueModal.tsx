import { useEffect, useState } from 'react';
import { EndingInfo } from '../types/game';
import {
  getHunterSprites,
  getCrowSprites,
  ProcessedHunterSprites,
  ProcessedCrowSprites,
} from '../utils/spriteProcessor';
import { GREAT_ONE_ASSETS, GreatOneId } from '../utils/greatOnesAssets';
import churchyardGardenImg from '../assets/images/churchyard_garden_plots_1797692877178.jpg';
import { X, Award, BookOpen, Eye, EyeOff } from 'lucide-react';

interface EpilogueModalProps {
  ending: EndingInfo;
  totalEndings?: number;
  onClose: () => void;
  onReturnToTitle: () => void;
}

interface EndingVisualConfig {
  src: string;
  character: 'hunter' | 'crow';
  pose: 'guard' | 'conflict' | 'yandere' | 'combat' | 'arrogant' | 'chikage' | 'dash' | 'unmasked';
  objectPosition: string;
  isSnowy: boolean;
  isCosmic: boolean;
  isCrimson: boolean;
  isFourthWall: boolean;
  greatOneId?: GreatOneId;
  hideSprite?: boolean;
}

function getEndingVisualConfig(endingId: number): EndingVisualConfig {
  // Endings #23 - #30 (Expanded Lovecraft × Bloodborne & 4th-Wall Finale)
  if (endingId === 23) {
    return {
      src: '/assets/aistudio/Analise_thron_d4fa033e.jpeg',
      character: 'crow',
      pose: 'unmasked',
      objectPosition: '50% 8%',
      isSnowy: true,
      isCosmic: false,
      isCrimson: true,
      isFourthWall: false,
    };
  }
  if (endingId === 24) {
    return {
      src: '/assets/aistudio/Altar_of_Despair_bbd790c7.jpeg',
      character: 'hunter',
      pose: 'guard',
      objectPosition: '50% 10%',
      isSnowy: false,
      isCosmic: true,
      isCrimson: false,
      isFourthWall: false,
      greatOneId: 'ebrietas',
      hideSprite: true,
    };
  }
  if (endingId === 25) {
    return {
      src: '/assets/aistudio/Oden_Chapel_3451bf3c.jpeg',
      character: 'hunter',
      pose: 'guard',
      objectPosition: '50% 10%',
      isSnowy: false,
      isCosmic: true,
      isCrimson: true,
      isFourthWall: false,
      greatOneId: 'formless_oedon',
      hideSprite: true,
    };
  }
  if (endingId === 26) {
    return {
      src: '/assets/aistudio/Grand_Cathedral_pixel_b6a6096d.jpg',
      character: 'hunter',
      pose: 'yandere',
      objectPosition: '50% 10%',
      isSnowy: false,
      isCosmic: true,
      isCrimson: true,
      isFourthWall: false,
      greatOneId: 'moon_presence',
      hideSprite: true,
    };
  }
  if (endingId === 27) {
    return {
      src: '/assets/aistudio/Iosefka_Clinic_b4a14b8c.jpeg',
      character: 'hunter',
      pose: 'guard',
      objectPosition: '50% 10%',
      isSnowy: false,
      isCosmic: true,
      isCrimson: true,
      isFourthWall: false,
      hideSprite: true,
    };
  }
  if (endingId === 28) {
    return {
      src: '/assets/aistudio/Astral_Clocktower_f22cd52d.jpeg',
      character: 'crow',
      pose: 'unmasked',
      objectPosition: '50% 10%',
      isSnowy: true,
      isCosmic: true,
      isCrimson: false,
      isFourthWall: false,
      hideSprite: true,
    };
  }
  if (endingId === 29) {
    return {
      src: '/assets/aistudio/cell_99edead7.png',
      character: 'hunter',
      pose: 'yandere',
      objectPosition: '50% 6%',
      isSnowy: false,
      isCosmic: true,
      isCrimson: true,
      isFourthWall: true,
      greatOneId: 'amygdala',
      hideSprite: true,
    };
  }
  if (endingId === 30) {
    return {
      src: '/assets/aistudio/Route_30_eb88d743.jpeg',
      character: 'hunter',
      pose: 'yandere',
      objectPosition: '50% 25%',
      isSnowy: false,
      isCosmic: false,
      isCrimson: true,
      isFourthWall: true,
      hideSprite: true,
    };
  }
  if (endingId === 31) {
    return {
      src: '/assets/aistudio/badend_8ba22469.jpeg',
      character: 'hunter',
      pose: 'yandere',
      objectPosition: '50% 25%',
      isSnowy: false,
      isCosmic: false,
      isCrimson: true,
      isFourthWall: false,
      hideSprite: true,
    };
  }

  // Cainhurst & Bloody Crow endings (#11 - #20)
  if (endingId >= 11 && endingId <= 20) {
    const pose: EndingVisualConfig['pose'] =
      endingId === 17
        ? 'dash'
        : endingId === 13 || endingId === 15 || endingId === 16
        ? 'chikage'
        : 'unmasked';

    return {
      src: '/assets/aistudio/Castle_Cainhurst_f5a27a94.jpeg',
      character: 'crow',
      pose,
      objectPosition: '50% 8%',
      isSnowy: true,
      isCosmic: endingId === 20,
      isCrimson: endingId !== 11,
      isFourthWall: endingId === 19 || endingId === 20,
    };
  }

  // Hunter 4th-Wall / Nightmare endings (#21 - #22)
  if (endingId === 21 || endingId === 22) {
    return {
      src:
        endingId === 22
          ? '/assets/aistudio/Grand_Cathedral_pixel_b6a6096d.jpg'
          : '/assets/aistudio/cell_99edead7.png',
      character: 'hunter',
      pose: 'yandere',
      objectPosition: '50% 5%',
      isSnowy: false,
      isCosmic: endingId === 22,
      isCrimson: true,
      isFourthWall: true,
    };
  }

  // Ending #10: Lumenflower True Happy Ending
  if (endingId === 10) {
    return {
      src: churchyardGardenImg,
      character: 'hunter',
      pose: 'conflict',
      objectPosition: '50% 8%',
      isSnowy: false,
      isCosmic: false,
      isCrimson: false,
      isFourthWall: false,
    };
  }

  // Ending #1 (Dawn Escape) & #9 (Cosmic Ascension)
  if (endingId === 1 || endingId === 9) {
    return {
      src: '/assets/aistudio/Grand_Cathedral_pixel_b6a6096d.jpg',
      character: 'hunter',
      pose: 'conflict',
      objectPosition: '50% 10%',
      isSnowy: false,
      isCosmic: endingId === 9,
      isCrimson: false,
      isFourthWall: false,
    };
  }

  // Ending #4 (Last Blade) & #6 (Beast Within)
  if (endingId === 4 || endingId === 6) {
    return {
      src: '/assets/aistudio/Grand_Cathedral_pixel_b6a6096d.jpg',
      character: 'hunter',
      pose: 'combat',
      objectPosition: '50% 10%',
      isSnowy: false,
      isCosmic: false,
      isCrimson: true,
      isFourthWall: false,
    };
  }

  // Ending #5 (Golden Cage - Yandere Obsession)
  if (endingId === 5) {
    return {
      src: '/assets/aistudio/cell_99edead7.png',
      character: 'hunter',
      pose: 'yandere',
      objectPosition: '50% 6%',
      isSnowy: false,
      isCosmic: false,
      isCrimson: true,
      isFourthWall: false,
    };
  }

  // Ending #2 (Drained Dry), #3 (Insight Collapse), #7 (Cold Farewell), #8 (Companions)
  return {
    src: '/assets/aistudio/cell_99edead7.png',
    character: 'hunter',
    pose: endingId === 8 ? 'conflict' : 'guard',
    objectPosition: '50% 10%',
    isSnowy: false,
    isCosmic: endingId === 3,
    isCrimson: endingId === 2,
    isFourthWall: false,
  };
}

export function EpilogueModal({
  ending,
  totalEndings = 31,
  onClose,
  onReturnToTitle,
}: EpilogueModalProps) {
  const visual = getEndingVisualConfig(ending.id);
  const [backdropSrc, setBackdropSrc] = useState<string>(visual.src);
  const [hunterSprites, setHunterSprites] = useState<ProcessedHunterSprites | null>(null);
  const [crowSprites, setCrowSprites] = useState<ProcessedCrowSprites | null>(null);
  const [hideText, setHideText] = useState<boolean>(false);

  useEffect(() => {
    setBackdropSrc(visual.src);
    setHideText(false);
  }, [ending.id, visual.src]);

  useEffect(() => {
    let mounted = true;
    if (visual.hideSprite) {
      return () => {
        mounted = false;
      };
    }
    if (visual.character === 'crow') {
      getCrowSprites()
        .then((res) => {
          if (mounted) setCrowSprites(res);
        })
        .catch(() => {});
    } else {
      getHunterSprites()
        .then((res) => {
          if (mounted) setHunterSprites(res);
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, [visual.character, visual.hideSprite]);

  const activeSpriteSrc = (() => {
    if (visual.hideSprite) return null;
    if (visual.character === 'crow') {
      if (!crowSprites) return null;
      if (visual.pose === 'unmasked') return crowSprites.unmasked;
      if (visual.pose === 'chikage') return crowSprites.chikage;
      if (visual.pose === 'dash') return crowSprites.dash;
      return crowSprites.arrogant;
    }
    if (!hunterSprites) return null;
    if (visual.pose === 'yandere') return hunterSprites.yandere;
    if (visual.pose === 'combat') return hunterSprites.combat;
    if (visual.pose === 'conflict') return hunterSprites.conflict;
    return hunterSprites.guard;
  })();

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !hideText) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-lg p-2 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[#121214] border border-rose-900/60 w-[95vw] max-w-2xl sm:max-w-3xl h-[85dvh] max-h-[85dvh] sm:h-[86dvh] sm:max-h-[88dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        {/* Cutscene Background + Close-up Character Sprite Layer */}
        <div
          onClick={() => {
            if (hideText) setHideText(false);
          }}
          className={`absolute inset-0 z-0 overflow-hidden select-none ${
            hideText ? 'cursor-pointer' : 'pointer-events-none'
          }`}
        >
          <img
            src={backdropSrc}
            alt={ending.title}
            referrerPolicy="no-referrer"
            onError={() => {
              if (backdropSrc.startsWith('/assets/') && !backdropSrc.startsWith('/public/')) {
                setBackdropSrc('/public' + backdropSrc);
              }
            }}
            style={{
              imageRendering: 'pixelated',
              objectPosition: visual.objectPosition,
            }}
            className={`w-full h-full ${
              ending.id === 31 && hideText ? 'object-contain bg-black sm:object-cover' : 'object-cover'
            } transition-all duration-300 ${
              hideText
                ? visual.isSnowy
                  ? 'opacity-95 brightness-95 contrast-110 saturate-95'
                  : 'opacity-95 brightness-90 contrast-105'
                : visual.isSnowy
                ? 'opacity-55 brightness-75 contrast-120 saturate-85'
                : 'opacity-50 brightness-60 contrast-110'
            }`}
          />

          {/* Atmospheric Scrim & Mood Tint */}
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              hideText
                ? visual.isCosmic
                  ? 'bg-gradient-to-t from-black/75 via-purple-950/15 to-black/35'
                  : visual.isSnowy
                  ? 'bg-gradient-to-t from-black/70 via-slate-900/10 to-black/30'
                  : 'bg-gradient-to-t from-black/75 via-black/15 to-black/35'
                : visual.isCosmic
                ? 'bg-gradient-to-b from-purple-950/65 via-[#0e0e11]/75 to-black/92'
                : visual.isSnowy
                ? 'bg-gradient-to-b from-slate-900/60 via-[#0e0e11]/72 to-black/92'
                : 'bg-gradient-to-b from-rose-950/40 via-[#0e0e11]/78 to-black/94'
            }`}
          />

          {/* Falling Snow Particles for Cainhurst Endings */}
          {visual.isSnowy && (
            <div
              className="absolute inset-0 opacity-50 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(2px 2px at 14% 20%, #e0f2fe 80%, transparent 0), radial-gradient(2px 2px at 72% 16%, #f8fafc 80%, transparent 0), radial-gradient(2px 2px at 46% 60%, #bae6fd 80%, transparent 0), radial-gradient(2px 2px at 84% 72%, #f1f5f9 80%, transparent 0)',
                backgroundSize: '130px 130px',
              }}
            />
          )}

          {/* Crimson / 4th-Wall Aura */}
          {visual.isCrimson && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: visual.isFourthWall
                  ? 'radial-gradient(circle at 50% 38%, rgba(225, 29, 72, 0.36), transparent 66%)'
                  : 'radial-gradient(circle at 50% 45%, rgba(159, 18, 57, 0.28), transparent 68%)',
              }}
            />
          )}

          {/* Zoomed Close-Up Character or Great One Sprite Behind Text Box */}
          {visual.greatOneId ? (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-16 sm:pb-24">
              <img
                src={GREAT_ONE_ASSETS[visual.greatOneId].src}
                alt={GREAT_ONE_ASSETS[visual.greatOneId].name}
                draggable={false}
                style={{
                  imageRendering: 'pixelated',
                  filter: visual.isFourthWall
                    ? 'drop-shadow(0 0 28px rgba(225,29,72,0.68)) drop-shadow(0 0 12px rgba(139,92,246,0.55))'
                    : 'drop-shadow(0 0 26px rgba(56,189,248,0.55))',
                }}
                className={`w-auto max-w-[92%] object-contain transition-all duration-300 ${
                  hideText
                    ? 'h-[76%] sm:h-[82%] opacity-100 scale-[1.05]'
                    : 'h-[66%] sm:h-[72%] opacity-90'
                }`}
              />
            </div>
          ) : (
            activeSpriteSrc && (
              <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
                <img
                  src={activeSpriteSrc}
                  alt={ending.title}
                  draggable={false}
                  style={{
                    imageRendering: 'pixelated',
                    objectPosition: visual.objectPosition,
                    filter: visual.isFourthWall
                      ? 'drop-shadow(0 0 22px rgba(225,29,72,0.55))'
                      : visual.isCrimson
                      ? 'drop-shadow(0 0 16px rgba(190,18,60,0.4))'
                      : 'drop-shadow(0 12px 22px rgba(0,0,0,0.9))',
                  }}
                  className={`w-auto max-w-none object-cover transition-all duration-300 ${
                    hideText
                      ? visual.isFourthWall
                        ? 'h-[126%] sm:h-[132%] translate-y-[12%] opacity-100 scale-[1.03]'
                        : 'h-[118%] sm:h-[124%] translate-y-[10%] opacity-100'
                      : visual.isFourthWall
                      ? 'h-[122%] sm:h-[128%] translate-y-[14%] opacity-85'
                      : 'h-[114%] sm:h-[120%] translate-y-[12%] opacity-75'
                  }`}
                />
              </div>
            )
          )}

          {/* Subtle Bottom Caption & Vignette in Cutscene Preview Mode */}
          <div className="absolute inset-0 shadow-[inset_0_0_32px_rgba(0,0,0,0.88)] pointer-events-none" />
          {hideText && (
            <div className="absolute bottom-3 inset-x-4 flex items-center justify-between pointer-events-none">
              <span className="px-2.5 py-1 bg-black/70 border border-zinc-700/70 rounded text-[11px] font-mono text-zinc-300">
                #{ending.id} · {ending.title}
              </span>
              <span className="px-2.5 py-1 bg-black/70 border border-zinc-700/70 rounded text-[11px] font-mono text-zinc-400">
                แตะหน้าจอเพื่อแสดงข้อความกลับ
              </span>
            </div>
          )}
        </div>

        {/* Floating Show Text Controls when Cutscene Text is Hidden */}
        {hideText ? (
          <div className="relative z-20 p-3 sm:p-4 flex justify-end items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={() => setHideText(false)}
              className="min-h-[44px] px-3 py-1.5 bg-zinc-950/85 hover:bg-zinc-900 border border-rose-700/70 text-rose-200 text-xs font-mono rounded flex items-center gap-1.5 shadow-lg transition cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>แสดงข้อความ (Show Text)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-zinc-950/85 hover:bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white rounded transition cursor-pointer"
              aria-label="ปิดหน้าต่างฉากจบ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            {/* Modal Header */}
            <div className="sticky top-0 z-50 flex items-center justify-between gap-2 p-2.5 sm:p-4 border-b border-zinc-800/80 bg-rose-950/80 shrink-0 backdrop-blur-md">
              <div className="flex items-center space-x-2 text-rose-400 min-w-0">
                <Award className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse shrink-0" />
                <span className="text-[11px] sm:text-xs uppercase font-mono tracking-widest truncate">
                  ฉากจบที่ {ending.id}/{totalEndings} · {ending.title}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setHideText(true)}
                  className="min-h-[44px] px-2.5 py-1 bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-700 hover:border-rose-600/70 text-zinc-200 text-[11px] sm:text-xs font-mono rounded flex items-center gap-1.5 transition cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden sm:inline">ดูภาพคัตซีน (Hide Text)</span>
                  <span className="sm:hidden">ซ่อนข้อความ</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="ปิดหน้าต่างฉากจบ"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer -mr-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Ending Content Body */}
            <div className="relative z-10 p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 overflow-y-auto flex-1 min-h-0 flex flex-col">
              <div className="mt-auto text-center space-y-1.5 bg-black/55 border border-zinc-800/60 rounded-lg px-4 py-3 backdrop-blur-xs">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-wide text-rose-400 drop-shadow-[0_2px_10px_rgba(225,29,72,0.55)]">
                  {ending.title}
                </h1>
                <p className="text-[11px] sm:text-xs uppercase font-mono text-zinc-200">
                  {ending.subtitle}
                </p>
              </div>

              <div className="bg-zinc-950/78 p-4 sm:p-5 rounded border border-zinc-800/80 space-y-2 backdrop-blur-sm">
                <h3 className="text-[11px] sm:text-xs uppercase font-mono tracking-wider text-rose-400">
                  บทสรุปเหตุการณ์
                </h3>
                <p className="text-xs sm:text-sm md:text-base text-zinc-100 font-sans leading-relaxed">
                  {ending.description}
                </p>
              </div>

              <div className="bg-[#0e0e11]/84 p-4 sm:p-5 rounded border border-rose-900/50 space-y-2 shadow-inner backdrop-blur-sm">
                <h3 className="text-[11px] sm:text-xs uppercase font-mono tracking-wider text-amber-400 flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>อ่านบทส่งท้าย: เรื่องราวต่อจากนั้น (Epilogue)</span>
                </h3>
                <p className="text-xs sm:text-sm md:text-base text-zinc-100 font-sans leading-relaxed italic">
                  "{ending.epilogue}"
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="relative z-10 p-3 sm:p-4 bg-zinc-950/90 border-t border-zinc-800/90 flex justify-end shrink-0 backdrop-blur-sm">
              <button
                type="button"
                onClick={onReturnToTitle}
                className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#881337] hover:bg-rose-800 text-zinc-100 text-xs sm:text-sm font-semibold uppercase tracking-wider rounded transition cursor-pointer flex items-center justify-center space-x-2"
              >
                <span>กลับสู่หน้าจอหลัก (Return to Title)</span>
                <span>▶</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
