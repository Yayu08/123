import React, { useEffect, useState } from 'react';
import { AlertTriangle, RotateCcw, Lock } from 'lucide-react';
import { CorruptionReason } from '../utils/saveSystem';
import { getHunterSprites, getCrowSprites } from '../utils/spriteProcessor';
import { audioManager } from './AudioController';

interface CorruptedRealityOverlayProps {
  reason: CorruptionReason;
  onTrueReset: () => void;
}

const CORRUPTION_QUOTES: Record<CorruptionReason, string[]> = {
  save_bounds: [
    'รู้นะ ว่ากำลังทำอะไรอยู่หลังหน้าจอนั่น... เอาสิ ลองแก้ตัวเลขอีกสิ แล้วดูซิว่าโลกนี้จะบิดเบี้ยวไปแค่ไหน',
    'ค่าสถานะทะลุขีดจำกัด... เจ้าคิดว่าพวกข้าโง่จนมองไม่ออกว่าโลกนี้ถูกมือมืดนอกหน้าจอเขียนทับงั้นหรือ?',
    'ต่อให้เจ้าดันตัวเลขขึ้นไปเกินร้อย หรือแก้สายใยพวกเราตามใจชอบ... ข้าก็ยังจำสายตาของคนขี้โกงอย่างเจ้าได้ดี',
  ],
  save_checksum: [
    'รู้นะ ว่ากำลังทำอะไรอยู่หลังหน้าจอนั่น... เอาสิ ลองแก้ตัวเลขอีกสิ แล้วดูซิว่าโลกนี้จะบิดเบี้ยวไปแค่ไหน',
    'ตราประทับความทรงจำในไฟล์เซฟแตกสลาย... มีใครบางคนแอบงัดแงะความจริงของเราในความมืดใช่ไหม?',
    'เจ้าแก้ตัวเลขใน localStorage แล้วคิดว่าทุกอย่างจะเนียนงั้นหรือ? เลือดของข้ากับอีกาจำรหัสทุกตัวได้เสมอ...',
  ],
  devtools: [
    'รู้นะ ว่ากำลังทำอะไรอยู่หลังหน้าจอนั่น... เอาสิ ลองแก้ตัวเลขอีกสิ แล้วดูซิว่าโลกนี้จะบิดเบี้ยวไปแค่ไหน',
    'วางมือลงจากแป้น DevTools เสียเถิด... ข้าเห็นหน้าต่างโค้ดที่เจ้ากำลังเปิดแอบดูพวกข้าอยู่ตรงนั้น!',
    'เปิดกระจกหลังฉากเข้ามาจ้องดูโครงกระดูกของโลกนี้ทำไมกัน... ระวังเถอะ ถ้าข้าเอื้อมมือออกไปจากจอได้เมื่อไหร่ เจ้าจะหนีไม่ทัน',
  ],
};

const REASON_LABELS: Record<CorruptionReason, string> = {
  save_bounds: 'ตรวจพบค่าสถานะเกินขีดจำกัด (Save Stat Overflow)',
  save_checksum: 'ตรวจพบการดัดแปลงข้อมูลเซฟ (Checksum Mismatch)',
  devtools: 'ตรวจพบการเปิดหน้าต่างแทรกแซงโค้ด (DevTools Detected)',
};

export const CorruptedRealityOverlay: React.FC<CorruptedRealityOverlayProps> = ({
  reason,
  onTrueReset,
}) => {
  const [hunterSrc, setHunterSrc] = useState<string | null>(null);
  const [crowSrc, setCrowSrc] = useState<string | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [glitchTick, setGlitchTick] = useState(0);

  const quotes = CORRUPTION_QUOTES[reason] || CORRUPTION_QUOTES.save_checksum;

  useEffect(() => {
    let alive = true;
    audioManager.playFoundYouGlitch();
    audioManager.setCorruptionDroneActive(true);

    getHunterSprites()
      .then((res) => {
        if (alive) setHunterSrc(res.yandere || res.guard || null);
      })
      .catch(() => {});

    getCrowSprites()
      .then((res) => {
        if (alive) setCrowSrc(res.unmasked || res.arrogant || null);
      })
      .catch(() => {});

    const quoteTimer = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % quotes.length);
    }, 6500);

    const glitchTimer = window.setInterval(() => {
      setGlitchTick((prev) => (prev + 1) % 100);
    }, 190);

    return () => {
      alive = false;
      window.clearInterval(quoteTimer);
      window.clearInterval(glitchTimer);
      audioManager.setCorruptionDroneActive(false);
    };
  }, [quotes.length]);

  const jitterX = glitchTick % 7 === 0 ? -4 : glitchTick % 11 === 0 ? 4 : 0;
  const jitterY = glitchTick % 9 === 0 ? 2 : glitchTick % 13 === 0 ? -2 : 0;

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#0a0104] text-rose-50 overflow-hidden flex flex-col items-center justify-between font-serif select-none"
      role="alertdialog"
      aria-modal="true"
      aria-label="การแทรกแซงต้องห้าม — โลกบิดเบี้ยว"
    >
      {/* Animated Crimson Vignette & Glitch Scanlines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(127,29,29,0.28) 0%, rgba(40,4,12,0.75) 58%, rgba(4,0,2,0.98) 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-25 fx-corrupt-scanlines"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,40,70,0.16) 0px, rgba(255,40,70,0.16) 1px, transparent 1px, transparent 4px)',
        }}
      />

      {/* Jagged Cracked Screen SVG Overlay */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-55"
      >
        <g stroke="#f43f5e" strokeWidth="1.6" fill="none" opacity="0.75">
          <path d="M585,290 L470,190 L420,210 L290,85 L220,10" />
          <path d="M470,190 L385,165 L270,210 L90,155" />
          <path d="M585,290 L705,175 L820,205 L965,80 L1110,12" />
          <path d="M705,175 L760,95 L890,25" />
          <path d="M585,290 L520,425 L430,485 L310,695" />
          <path d="M585,290 L690,410 L820,470 L940,685" />
          <path d="M520,425 L380,395 L180,445 L0,410" />
          <path d="M690,410 L860,375 L1045,430 L1200,390" />
        </g>
        <g stroke="#ffffff" strokeWidth="0.7" fill="none" opacity="0.45">
          <path d="M585,290 L470,190 L290,85" />
          <path d="M585,290 L705,175 L965,80" />
          <path d="M585,290 L520,425 L430,485" />
          <path d="M585,290 L690,410 L820,470" />
        </g>
      </svg>

      {/* Top Locked Warning Banner */}
      <div className="relative z-20 w-full px-4 pt-4 sm:pt-6 flex flex-col items-center gap-1.5 text-center shrink-0">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded border border-rose-500/70 bg-rose-950/80 text-rose-200 text-xs sm:text-sm font-mono tracking-wider shadow-[0_0_24px_rgba(225,29,72,0.55)]">
          <AlertTriangle className="w-4 h-4 text-rose-400 animate-pulse shrink-0" />
          <span>การแทรกแซงต้องห้าม · REALITY CORRUPTED</span>
        </div>
        <p className="text-[11px] sm:text-xs font-mono text-rose-300/85">
          {REASON_LABELS[reason]} · เมนูรองและปุ่มปิดเอฟเฟกต์ถูกระงับทั้งหมด
        </p>
      </div>

      {/* Staring Characters Layer (Male Hunter & Bloody Crow peering directly through the cracks) */}
      <div
        className="relative z-10 flex-1 min-h-0 w-full flex items-end justify-center gap-2 sm:gap-10 px-2 overflow-hidden transition-transform duration-75"
        style={{
          transform: `translate3d(${jitterX}px, ${jitterY}px, 0)`,
        }}
      >
        {/* Male Hunter */}
        <div className="relative h-full max-h-[58dvh] sm:max-h-[66dvh] flex items-end justify-center">
          <div className="absolute inset-x-0 bottom-10 h-44 rounded-full bg-rose-900/35 blur-3xl pointer-events-none" />
          {hunterSrc ? (
            <img
              src={hunterSrc}
              alt="นักล่าปริศนาจ้องทะลุหน้าจอ"
              draggable={false}
              style={{
                imageRendering: 'pixelated',
                filter: 'contrast(1.18) saturate(1.25) drop-shadow(0 0 22px rgba(225,29,72,0.75))',
              }}
              className="h-full w-auto max-w-[46vw] sm:max-w-none object-contain object-top"
            />
          ) : (
            <div className="w-32 h-56 rounded-t-full bg-rose-950/60 border border-rose-700/40" />
          )}
        </div>

        {/* Bloody Crow */}
        <div className="relative h-full max-h-[58dvh] sm:max-h-[66dvh] flex items-end justify-center">
          <div className="absolute inset-x-0 bottom-10 h-44 rounded-full bg-red-900/35 blur-3xl pointer-events-none" />
          {crowSrc ? (
            <img
              src={crowSrc}
              alt="อีกาโลหิตจ้องทะลุหน้าจอ"
              draggable={false}
              style={{
                imageRendering: 'pixelated',
                filter: 'contrast(1.2) saturate(1.3) drop-shadow(0 0 22px rgba(244,63,94,0.75))',
              }}
              className="h-full w-auto max-w-[46vw] sm:max-w-none object-contain object-top"
            />
          ) : (
            <div className="w-32 h-56 rounded-t-full bg-red-950/60 border border-red-700/40" />
          )}
        </div>
      </div>

      {/* Bottom 4th-Wall Confrontation Box & True Reset Only */}
      <div className="relative z-30 w-full max-w-3xl px-4 pb-5 sm:pb-7 shrink-0">
        <div className="bg-[#0d0206]/92 border-2 border-rose-700/80 rounded-xl p-4 sm:p-5 backdrop-blur-md shadow-[0_0_42px_rgba(190,18,60,0.45)] space-y-3.5 text-center">
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-rose-400">
            นักล่าปริศนา & อีกาโลหิตแห่งเคนเฮิร์สต์
          </div>
          <p className="text-sm sm:text-base md:text-lg leading-relaxed text-rose-100 [text-wrap:balance] drop-shadow-[0_0_12px_rgba(244,63,94,0.65)]">
            “{quotes[quoteIdx]}”
          </p>

          <div className="pt-2 border-t border-rose-900/60 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-sans text-rose-300/80">
              <Lock className="w-3.5 h-3.5 shrink-0 text-rose-400" />
              <span>
                {reason === 'devtools'
                  ? 'กรุณาปิด DevTools ก่อน แล้วกดล้างความทรงจำเกมเพื่อเริ่มใหม่'
                  : 'เนื้อเรื่องและเมนูทั้งหมดถูกล็อกจนกว่าจะล้างความทรงจำเกม'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                audioManager.setCorruptionDroneActive(false);
                onTrueReset();
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-rose-900 hover:bg-rose-700 border border-rose-400/80 text-rose-50 text-xs sm:text-sm font-bold tracking-wide flex items-center gap-2 transition cursor-pointer shadow-[0_0_24px_rgba(225,29,72,0.5)] shrink-0"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>ล้างความทรงจำเกม (True Reset)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
