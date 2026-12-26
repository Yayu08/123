import React, { useState, useEffect } from 'react';
import { LocationType, TimePhase } from '../types/game';

export type { LocationType };

interface LocationBackgroundProps {
  location: LocationType;
  isBloodMoon: boolean;
  timePhase?: TimePhase;
}

export const LOCATION_BG_MAP: Record<LocationType, { src: string; alt: string; shortLabel: string }> = {
  cell: {
    src: '/assets/aistudio/cell_99edead7.png',
    alt: 'ห้องขังใต้ดินมุมมองด้านใน (Subterranean Cell)',
    shortLabel: 'ห้องขังใต้ดิน',
  },
  garden: {
    src: '/src/assets/images/churchyard_garden_plots_1797692877178.jpg',
    alt: 'สวนร้างหลังโบสถ์ (Secret Back Courtyard Garden)',
    shortLabel: 'สวนร้างหลังโบสถ์',
  },
  cathedral_hall: {
    src: '/assets/aistudio/Grand_Cathedral_pixel_b6a6096d.jpg',
    alt: 'โถงวิหารหลัก (Cathedral Main Hall)',
    shortLabel: 'โถงมหาวิหาร',
  },
  cainhurst: {
    src: '/assets/aistudio/Lumenflower_Gardens___Balcony_af3c567a.jpeg',
    alt: 'ระเบียงหน้าต่างชั้นบน (Upper Window Balcony)',
    shortLabel: 'ระเบียงหน้าต่างชั้นบน',
  },
  cainhurst_castle: {
    src: '/assets/aistudio/Castle_Cainhurst_f5a27a94.jpeg',
    alt: 'ลานหิมะหน้าปราสาทเคนเฮิร์สต์ (Cainhurst Snow Courtyard)',
    shortLabel: 'ปราสาทหิมะเคนเฮิร์สต์',
  },
  cainhurst_entrance: {
    src: '/assets/aistudio/Cainhurst_Hall_43dd2829.jpeg',
    alt: 'โถงบันไดคู่ทางเข้าปราสาทเคนเฮิร์สต์ (Forsaken Castle Cainhurst Entrance Hall)',
    shortLabel: 'โถงบันไดคู่เคนเฮิร์สต์',
  },
  cainhurst_hallway: {
    src: '/assets/aistudio/Cainhurst_Hall_way_1c32eb4d.jpeg',
    alt: 'โถงทางเดินยาวปราสาทเคนเฮิร์สต์ (Cainhurst Royal Hallway)',
    shortLabel: 'โถงทางเดินเคนเฮิร์สต์',
  },
  cainhurst_throne: {
    src: '/assets/aistudio/Analise_thron_d4fa033e.jpeg',
    alt: 'แท่นบัลลังก์คู่ราชินีแอนนาลีส (Queen Annalise Throne Room)',
    shortLabel: 'บัลลังก์ราชินีเคนเฮิร์สต์',
  },
  church_altar: {
    src: '/assets/aistudio/reserch_hall_ca95ed23.png',
    alt: 'หอวิจัยศาสนจักร (Research Hall)',
    shortLabel: 'หอวิจัยศาสนจักร',
  },
  alleys: {
    src: '/src/assets/images/yharnam_dark_alleys_1797692877273.jpg',
    alt: 'ตรอกมืดแห่งยาร์นัม (Yharnam Dark Alleys)',
    shortLabel: 'ตรอกมืดยาร์นัม',
  },
  forbidden_woods: {
    src: '/assets/aistudio/_______620ad7e6.jpeg',
    alt: 'ทางเข้ากังหันลมริมป่าต้องห้าม (Forbidden Woods Windmill Exterior)',
    shortLabel: 'กังหันลมป่าต้องห้าม',
  },
  woods_windmill_interior: {
    src: '/assets/aistudio/___________e705ea05.jpeg',
    alt: 'ด้านในห้องเฟืองไม้ กังหันลมป่าต้องห้าม (Forbidden Woods Windmill Interior)',
    shortLabel: 'ห้องเฟืองกังหันลม',
  },
  tomb_of_oedon: {
    src: '/assets/aistudio/Tomb_of_Oedon_2c6f9388.jpeg',
    alt: 'ลานหน้าสุสานโอเดียน (Tomb of Oedon)',
    shortLabel: 'สุสานโอเดียน',
  },
  grand_cathedral: {
    src: '/assets/aistudio/______________Cathedral_Ward______________Forbidden_Woods__73c62236.jpeg',
    alt: 'ระเบียงหินเขตวิหาร (Cathedral Ward Balcony)',
    shortLabel: 'ระเบียงเขตวิหาร',
  },
  cathedral_lady_altar: {
    src: '/assets/aistudio/_______________Cathedral_Ward__5197465f.jpeg',
    alt: 'แท่นบูชาลับสตรีแห่งวิหาร (Cathedral Ward Hidden Lady Altar)',
    shortLabel: 'แท่นบูชาสตรี',
  },
  cathedral_logarius_altar: {
    src: '/assets/aistudio/________________Logarius___________Cathedral_Ward_1cbc871b.jpeg',
    alt: 'แท่นบูชาอาจารย์ Logarius เขตวิหาร (Master Logarius Altar)',
    shortLabel: 'แท่นบูชา Logarius',
  },
  oedon_chapel: {
    src: '/assets/aistudio/Oden_Chapel_3451bf3c.jpeg',
    alt: 'โบสถ์โอเดียน (Oedon Chapel)',
    shortLabel: 'โบสถ์โอเดียน',
  },
  iosefkas_clinic: {
    src: '/assets/aistudio/Iosefka_Clinic_b4a14b8c.jpeg',
    alt: 'คลินิกของไอโอเซฟกา (Iosefka\'s Clinic)',
    shortLabel: 'คลินิกไอโอเซฟกา',
  },
  astral_clocktower: {
    src: '/assets/aistudio/Astral_Clocktower_f22cd52d.jpeg',
    alt: 'หอวิจัยและหอนาฬิกาดารา (Research Hall & Astral Clocktower)',
    shortLabel: 'หอนาฬิกาดารา',
  },
  altar_of_despair: {
    src: '/assets/aistudio/Altar_of_Despair_bbd790c7.jpeg',
    alt: 'แท่นบูชาแห่งความสิ้นหวัง (Altar of Despair)',
    shortLabel: 'แท่นบูชาสิ้นหวัง',
  },
  hypogean_gaol: {
    src: '/assets/aistudio/Hypogean_Gaol___Underground_Cell_c06025cd.png',
    alt: "คุกใต้ดินย่าฮาร์กูล (Yahar'gul, Hypogean Gaol)",
    shortLabel: 'คุกใต้ดิน Hypogean Gaol',
  },
  hunter_safehouse: {
    src: '/src/assets/images/hunter_safehouse_1798103643921.jpg',
    alt: "โรงฝึกนักล่าร้าง (Abandoned Hunter's Safehouse)",
    shortLabel: 'โรงฝึกนักล่าร้าง',
  },
};

const SNOW_PARTICLES = [
  { left: 3, size: 2, dur: 4.8, delay: 0.2 },
  { left: 8, size: 3, dur: 5.6, delay: 1.4 },
  { left: 14, size: 2, dur: 4.2, delay: 2.1 },
  { left: 20, size: 4, dur: 6.4, delay: 0.7 },
  { left: 27, size: 2, dur: 5.0, delay: 3.1 },
  { left: 33, size: 3, dur: 4.5, delay: 1.1 },
  { left: 40, size: 2, dur: 6.0, delay: 2.5 },
  { left: 46, size: 4, dur: 5.2, delay: 0.4 },
  { left: 53, size: 2, dur: 4.7, delay: 1.9 },
  { left: 59, size: 3, dur: 6.2, delay: 0.9 },
  { left: 66, size: 2, dur: 5.3, delay: 2.8 },
  { left: 72, size: 4, dur: 4.9, delay: 1.6 },
  { left: 78, size: 2, dur: 5.8, delay: 0.1 },
  { left: 85, size: 3, dur: 4.4, delay: 2.3 },
  { left: 91, size: 2, dur: 6.1, delay: 1.2 },
  { left: 96, size: 3, dur: 5.1, delay: 3.4 },
];

const BLOOD_PARTICLES = [
  { left: 6, size: 2, dur: 6.2, delay: 0.5 },
  { left: 18, size: 3, dur: 7.4, delay: 2.1 },
  { left: 31, size: 2, dur: 5.8, delay: 1.3 },
  { left: 44, size: 3, dur: 6.8, delay: 3.2 },
  { left: 57, size: 2, dur: 5.4, delay: 0.9 },
  { left: 68, size: 3, dur: 7.1, delay: 2.7 },
  { left: 79, size: 2, dur: 6.0, delay: 1.7 },
  { left: 92, size: 3, dur: 6.6, delay: 0.2 },
];

const LUMEN_SPORES = [
  { left: 10, bottom: 18, size: 3, dur: 7.5, delay: 0.4 },
  { left: 22, bottom: 24, size: 2, dur: 8.6, delay: 2.0 },
  { left: 36, bottom: 14, size: 4, dur: 6.8, delay: 1.1 },
  { left: 51, bottom: 20, size: 3, dur: 9.0, delay: 3.3 },
  { left: 64, bottom: 16, size: 2, dur: 7.8, delay: 0.8 },
  { left: 77, bottom: 26, size: 3, dur: 8.2, delay: 2.5 },
  { left: 88, bottom: 18, size: 3, dur: 7.2, delay: 1.6 },
];

const GOTHIC_DUST_MOTES = [
  { left: 6, top: 72, size: 2, dur: 11.5, delay: 0.4, dx: 24, dy: -54 },
  { left: 15, top: 44, size: 2, dur: 14.0, delay: 2.2, dx: -18, dy: -42 },
  { left: 24, top: 65, size: 3, dur: 12.8, delay: 1.1, dx: 30, dy: -60 },
  { left: 33, top: 28, size: 2, dur: 15.2, delay: 3.6, dx: 16, dy: -36 },
  { left: 42, top: 58, size: 2, dur: 13.4, delay: 0.9, dx: -26, dy: -48 },
  { left: 51, top: 78, size: 3, dur: 11.8, delay: 4.1, dx: 22, dy: -64 },
  { left: 60, top: 38, size: 2, dur: 14.6, delay: 1.8, dx: -20, dy: -44 },
  { left: 69, top: 68, size: 2, dur: 12.4, delay: 2.9, dx: 28, dy: -52 },
  { left: 78, top: 32, size: 3, dur: 16.0, delay: 0.2, dx: -22, dy: -38 },
  { left: 86, top: 56, size: 2, dur: 13.2, delay: 3.3, dx: 18, dy: -50 },
  { left: 93, top: 74, size: 2, dur: 12.0, delay: 1.5, dx: -16, dy: -46 },
];

export function LocationBackground({ location, isBloodMoon, timePhase = 'รุ่งสาง' }: LocationBackgroundProps) {
  const entry = LOCATION_BG_MAP[location] || LOCATION_BG_MAP.cell;
  const [imgSrc, setImgSrc] = useState(entry.src);

  useEffect(() => {
    setImgSrc(entry.src);
  }, [entry.src]);

  const isCainhurstCastle =
    location === 'cainhurst_castle' ||
    location === 'cainhurst_entrance' ||
    location === 'cainhurst_hallway' ||
    location === 'cainhurst_throne';
  const showBloodDrift =
    isBloodMoon ||
    location === 'cell' ||
    location === 'church_altar' ||
    location === 'cathedral_hall' ||
    location === 'grand_cathedral' ||
    location === 'cathedral_lady_altar' ||
    location === 'cathedral_logarius_altar' ||
    location === 'cainhurst_throne' ||
    location === 'iosefkas_clinic';
  const showLumenSpores =
    location === 'garden' ||
    location === 'cainhurst' ||
    location === 'forbidden_woods' ||
    location === 'altar_of_despair';

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#09090b]">
      {/* 16-Bit HD-2D Pixel Art Background */}
      <img
        src={imgSrc}
        alt={entry.alt}
        referrerPolicy="no-referrer"
        onError={() => {
          if (imgSrc.startsWith('/assets/') && !imgSrc.startsWith('/public/')) {
            setImgSrc('/public' + imgSrc);
          }
        }}
        style={{ imageRendering: 'pixelated' }}
        className={`w-full h-full object-cover object-center transition-all duration-700 ${
          location === 'hypogean_gaol'
            ? 'brightness-[0.80] contrast-[1.10] saturate-[0.82]'
            : isBloodMoon
            ? location === 'garden'
              ? 'brightness-[0.80] contrast-[1.08] saturate-[1.08] hue-rotate-[-38deg]'
              : 'brightness-[0.78] contrast-[1.08] sepia-[0.26] hue-rotate-[-35deg] saturate-[1.06]'
            : isCainhurstCastle
            ? 'brightness-[0.84] contrast-[1.08] saturate-[0.85]'
            : 'brightness-[0.84] contrast-[1.08] saturate-[0.85]'
        }`}
      />

      {/* Cainhurst Castle Frost & Drifting Pixel Snowflakes (stronger outdoors, subtle inside windows) */}
      {(isCainhurstCastle || location === 'cainhurst') && (
        <>
          {location === 'cainhurst_castle' && (
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/20 via-sky-950/10 to-rose-950/25 mix-blend-screen" />
          )}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {(location === 'cainhurst_castle' ? SNOW_PARTICLES : SNOW_PARTICLES.slice(0, 6)).map(
              (p, i) => (
              <span
                key={i}
                style={{
                  left: `${p.left}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  animation: `cainhurstSnow ${p.dur}s linear ${p.delay}s infinite`,
                }}
                className="absolute top-0 bg-slate-100/85 shadow-[0_0_6px_rgba(226,232,240,0.95)]"
              />
            ))}
          </div>
        </>
      )}

      {/* Floating Ambient Blood Mist / Crimson Droplets */}
      {showBloodDrift && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {(isBloodMoon ? BLOOD_PARTICLES : BLOOD_PARTICLES.slice(0, 4)).map((p, i) => (
            <span
              key={i}
              style={{
                left: `${p.left}%`,
                width: `${p.size}px`,
                height: `${p.size + 3}px`,
                animation: `bloodDropletDrift ${p.dur}s linear ${p.delay}s infinite`,
              }}
              className={`absolute top-0 ${
                isBloodMoon
                  ? 'bg-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.85)]'
                  : 'bg-rose-700/55 shadow-[0_0_6px_rgba(190,18,60,0.65)]'
              }`}
            />
          ))}
        </div>
      )}

      {/* Floating Glowing Lumenflower Spores (Churchyard Garden & Balcony) */}
      {showLumenSpores && !isBloodMoon && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {LUMEN_SPORES.map((p, i) => (
            <span
              key={i}
              style={{
                left: `${p.left}%`,
                bottom: `${p.bottom}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animation: `lumenSporeDrift ${p.dur}s ease-in-out ${p.delay}s infinite`,
              }}
              className="absolute bg-cyan-200/85 shadow-[0_0_10px_rgba(165,243,252,0.95)] rounded-none"
            />
          ))}
        </div>
      )}

      {/* Misty Fog & Gaslamp Shadow Overlay for Yharnam Alleys, Forbidden Woods, Windmill & Tomb of Oedon */}
      {(location === 'alleys' ||
        location === 'forbidden_woods' ||
        location === 'woods_windmill_interior' ||
        location === 'tomb_of_oedon' ||
        location === 'oedon_chapel' ||
        location === 'astral_clocktower') && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(148,163,184,0.2)_0%,rgba(9,9,11,0.58)_74%)] mix-blend-screen" />
      )}

      {/* Blood Moon Crimson Atmospheric Tint */}
      {(isBloodMoon || location === 'hypogean_gaol') && (
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
            location === 'hypogean_gaol'
              ? 'bg-purple-950/45 mix-blend-multiply'
              : location === 'garden'
              ? 'bg-rose-900/35 mix-blend-color'
              : 'bg-red-950/35 mix-blend-multiply'
          }`}
        />
      )}

      {/* Dynamic Time-of-Day Lighting Overlay (Dawn / Daytime / Dusk / Night) */}
      {!isBloodMoon && (
        <>
          {timePhase === 'รุ่งสาง' && (
            <div className="absolute inset-0 pointer-events-none transition-opacity duration-700 bg-sky-950/20 mix-blend-screen" />
          )}
          {(timePhase === 'กลางวัน' || timePhase === 'เช้า' || timePhase === 'บ่าย') && (
            <div className="absolute inset-0 pointer-events-none transition-opacity duration-700 bg-amber-200/5 mix-blend-overlay" />
          )}
          {(timePhase === 'ยามเย็น' || timePhase === 'พลบค่ำ') && (
            <div className="absolute inset-0 pointer-events-none transition-opacity duration-700 bg-amber-900/25 mix-blend-color-burn" />
          )}
          {timePhase === 'รัตติกาล' && (
            <div className="absolute inset-0 pointer-events-none transition-opacity duration-700 bg-black/40 mix-blend-multiply" />
          )}
        </>
      )}

      {/* Unified Victorian Gothic Atmosphere Overlay (Color Grading, Mist, Dust & Vignette) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(14,16,24,0.28)_0%,rgba(24,20,22,0.10)_42%,rgba(9,9,11,0.34)_100%)] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-slate-900/12 mix-blend-color"
      />
      <div
        aria-hidden="true"
        className="gothic-bg-mist absolute -inset-6 pointer-events-none bg-[radial-gradient(ellipse_at_20%_82%,rgba(148,163,184,0.13)_0%,transparent_52%),radial-gradient(ellipse_at_82%_76%,rgba(120,113,108,0.12)_0%,transparent_55%),radial-gradient(ellipse_at_50%_18%,rgba(100,116,139,0.08)_0%,transparent_60%)]"
      />
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {GOTHIC_DUST_MOTES.map((d, i) => (
          <span
            key={`dust-${i}`}
            style={
              {
                left: `${d.left}%`,
                top: `${d.top}%`,
                width: `${d.size}px`,
                height: `${d.size}px`,
                '--dust-dur': `${d.dur}s`,
                '--dust-delay': `${d.delay}s`,
                '--dust-x': `${d.dx}px`,
                '--dust-y': `${d.dy}px`,
              } as React.CSSProperties
            }
            className="gothic-dust-mote absolute rounded-full bg-stone-200/60 shadow-[0_0_5px_rgba(231,229,228,0.45)]"
          />
        ))}
      </div>

      {/* Measured Bottom & Edge Scrims / Victorian Vignette for WCAG AA Text & Sprite Legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/90 via-black/18 to-[#09090b]/60 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_34%,rgba(9,9,11,0.52)_72%,rgba(5,5,7,0.84)_100%)] pointer-events-none" />
    </div>
  );
}
