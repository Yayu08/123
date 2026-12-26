import React from 'react';

export type PixelItemKey =
  | 'bloodVial'
  | 'bloodElixir'
  | 'bloodSedative'
  | 'lumenNectar'
  | 'whetstone'
  | 'doctorBloodVial'
  | 'lumenBandage'
  | 'warmHerbTea'
  | 'royalBloodElixir'
  | 'cainhurstCrest'
  | 'moonPerfume'
  | 'lumen'
  | 'bloodRose'
  | 'moonFlower'
  | 'umbilicalCord'
  | 'herb'
  | 'bread'
  | 'locket'
  | 'lumenSeed'
  | 'bloodRoseSeed'
  | 'moonFlowerSeed'
  | 'vermin'
  | 'bloodDregs'
  | 'dreamNote'
  | 'bloodPetal'
  | 'ariannaBlood'
  | 'adellaBlood'
  | 'brainFluid'
  | 'silverWhistle'
  | 'sinisterBell'
  | 'basicBandage'
  | 'coldbloodFlowerbud'
  | 'tearStone'
  | 'frozenBloodDreg'
  | 'cainhurstSnowRosePetal'
  | 'hunterOathCharm'
  | 'ringOfBetrothal'
  | 'iosefkaBloodVial'
  | 'emptySoil';

interface PixelItemIconProps {
  itemKey: string;
  size?: number;
  className?: string;
}

export function PixelItemIcon({ itemKey, size = 36, className = '' }: PixelItemIconProps) {
  const renderGrid = () => {
    switch (itemKey) {
      case 'bloodVial':
      case 'bloodElixir': {
        const isElixir = itemKey === 'bloodElixir';
        const liquid = isElixir ? '#e11d48' : '#b91c1c';
        const liquidLight = isElixir ? '#fda4af' : '#ef4444';
        const glassBorder = isElixir ? '#fbbf24' : '#94a3b8';
        return (
          <>
            {/* Aura for Blood Elixir */}
            {isElixir && (
              <>
                <rect x="6" y="10" width="2" height="2" fill="#f43f5e" opacity="0.6" />
                <rect x="16" y="11" width="2" height="2" fill="#fbbf24" opacity="0.7" />
              </>
            )}
            {/* Cork / Pewter Stopper */}
            <rect x="10" y="2" width="4" height="2" fill="#78350f" />
            <rect x="9" y="4" width="6" height="2" fill={glassBorder} />
            {/* Vial Neck */}
            <rect x="10" y="6" width="1" height="3" fill="#cbd5e1" />
            <rect x="13" y="6" width="1" height="3" fill="#cbd5e1" />
            <rect x="11" y="6" width="2" height="3" fill="#334155" />
            {/* Gothic Body Outline */}
            <rect x="8" y="9" width="8" height="1" fill={glassBorder} />
            <rect x="7" y="10" width="1" height="9" fill={glassBorder} />
            <rect x="16" y="10" width="1" height="9" fill={glassBorder} />
            <rect x="8" y="19" width="8" height="2" fill={glassBorder} />
            {/* Empty Upper Glass */}
            <rect x="8" y="10" width="8" height="3" fill="#1e293b" />
            <rect x="9" y="10" width="1" height="2" fill="#94a3b8" opacity="0.6" />
            {/* Glowing Crimson Blood Liquid */}
            <rect x="8" y="13" width="8" height="6" fill={liquid} />
            <rect x="9" y="14" width="2" height="4" fill={liquidLight} />
            <rect x="13" y="16" width="2" height="2" fill="#881337" />
            {/* Gothic Filigree Cross */}
            <rect x="11" y="11" width="2" height="6" fill="#e2e8f0" opacity="0.75" />
            <rect x="10" y="13" width="4" height="1" fill="#e2e8f0" opacity="0.75" />
          </>
        );
      }

      case 'bloodSedative':
        return (
          <>
            {/* Amber Pungent Cocktail / Sedative Flask */}
            <rect x="10" y="2" width="4" height="2" fill="#92400e" />
            <rect x="9" y="4" width="6" height="2" fill="#d97706" />
            <rect x="10" y="6" width="4" height="2" fill="#78350f" />
            <rect x="7" y="8" width="10" height="1" fill="#cbd5e1" />
            <rect x="6" y="9" width="1" height="9" fill="#cbd5e1" />
            <rect x="17" y="9" width="1" height="9" fill="#cbd5e1" />
            <rect x="7" y="18" width="10" height="2" fill="#94a3b8" />
            {/* Dark Violet/Amber Restorative Liquid */}
            <rect x="7" y="9" width="10" height="3" fill="#1e1b4b" />
            <rect x="7" y="12" width="10" height="6" fill="#b45309" />
            <rect x="8" y="13" width="3" height="4" fill="#fbbf24" />
            <rect x="13" y="12" width="3" height="5" fill="#9f1239" />
            <rect x="11" y="10" width="2" height="2" fill="#fde68a" opacity="0.85" />
            <rect x="5" y="11" width="1" height="2" fill="#f59e0b" opacity="0.75" />
          </>
        );

      case 'lumenNectar':
        return (
          <>
            {/* Celestial Star Sparkles */}
            <rect x="4" y="6" width="2" height="2" fill="#7dd3fc" opacity="0.8" />
            <rect x="18" y="5" width="2" height="2" fill="#bae6fd" opacity="0.85" />
            <rect x="19" y="12" width="1" height="2" fill="#e0f2fe" opacity="0.7" />
            {/* Silver Stopper & Neck */}
            <rect x="10" y="2" width="4" height="2" fill="#e2e8f0" />
            <rect x="9" y="4" width="6" height="2" fill="#38bdf8" />
            <rect x="10" y="6" width="4" height="2" fill="#0284c7" />
            {/* Round Crystal Amphora */}
            <rect x="8" y="8" width="8" height="1" fill="#e0f2fe" />
            <rect x="6" y="9" width="2" height="2" fill="#bae6fd" />
            <rect x="16" y="9" width="2" height="2" fill="#bae6fd" />
            <rect x="5" y="11" width="1" height="6" fill="#bae6fd" />
            <rect x="18" y="11" width="1" height="6" fill="#bae6fd" />
            <rect x="6" y="17" width="12" height="2" fill="#7dd3fc" />
            <rect x="8" y="19" width="8" height="2" fill="#38bdf8" />
            {/* Luminous Sky-Blue Nectar Core */}
            <rect x="7" y="9" width="10" height="8" fill="#0284c7" />
            <rect x="6" y="11" width="12" height="6" fill="#0ea5e9" />
            <rect x="8" y="11" width="5" height="5" fill="#7dd3fc" />
            <rect x="9" y="12" width="2" height="3" fill="#ffffff" />
            <rect x="14" y="14" width="2" height="2" fill="#38bdf8" />
          </>
        );

      case 'whetstone':
        return (
          <>
            {/* Coarse Hunter Whetstone Block */}
            <rect x="4" y="12" width="16" height="6" fill="#3f3f46" />
            <rect x="5" y="10" width="14" height="3" fill="#52525b" />
            <rect x="6" y="8" width="12" height="2" fill="#71717a" />
            <rect x="7" y="9" width="10" height="1" fill="#a1a1aa" />
            {/* Saw Cleaver Scratch Marks & Spark */}
            <rect x="8" y="11" width="6" height="1" fill="#e4e4e7" />
            <rect x="12" y="13" width="4" height="1" fill="#27272a" />
            <rect x="17" y="6" width="2" height="2" fill="#fef08a" />
            <rect x="4" y="18" width="16" height="2" fill="#18181b" />
          </>
        );

      case 'doctorBloodVial':
        return (
          <>
            {/* Physician Special Calming Blood Vial */}
            <rect x="10" y="2" width="4" height="2" fill="#cbd5e1" />
            <rect x="9" y="4" width="6" height="2" fill="#10b981" />
            <rect x="7" y="7" width="10" height="13" fill="#1e293b" />
            <rect x="6" y="9" width="1" height="9" fill="#94a3b8" />
            <rect x="17" y="9" width="1" height="9" fill="#94a3b8" />
            <rect x="7" y="19" width="10" height="2" fill="#94a3b8" />
            <rect x="7" y="11" width="10" height="8" fill="#0f766e" />
            <rect x="7" y="14" width="10" height="5" fill="#be123c" />
            <rect x="11" y="9" width="2" height="6" fill="#ecfdf5" />
            <rect x="9" y="11" width="6" height="2" fill="#ecfdf5" />
            <rect x="8" y="15" width="2" height="3" fill="#fda4af" />
          </>
        );

      case 'lumenBandage':
        return (
          <>
            {/* Rolled Bandage Soaked in Lumen Herbs */}
            <rect x="5" y="9" width="12" height="9" fill="#e2e8f0" />
            <rect x="7" y="7" width="10" height="3" fill="#f8fafc" />
            <rect x="4" y="11" width="3" height="7" fill="#cbd5e1" />
            <rect x="17" y="11" width="3" height="5" fill="#a7f3d0" />
            {/* Cyan-Green Herb Glow Strips */}
            <rect x="7" y="12" width="9" height="2" fill="#34d399" />
            <rect x="9" y="15" width="6" height="1" fill="#67e8f4" />
            <rect x="11" y="8" width="2" height="2" fill="#22d3ee" />
          </>
        );

      case 'warmHerbTea':
        return (
          <>
            {/* Rising Steam */}
            <rect x="8" y="4" width="1" height="3" fill="#cbd5e1" opacity="0.7" />
            <rect x="12" y="3" width="1" height="4" fill="#e2e8f0" opacity="0.8" />
            <rect x="15" y="5" width="1" height="2" fill="#cbd5e1" opacity="0.65" />
            {/* Ceramic Cup & Handle */}
            <rect x="6" y="9" width="11" height="9" fill="#78350f" />
            <rect x="7" y="10" width="9" height="7" fill="#92400e" />
            <rect x="17" y="11" width="2" height="4" fill="#a16207" />
            <rect x="7" y="9" width="9" height="2" fill="#22c55e" />
            <rect x="8" y="9" width="6" height="1" fill="#86efac" />
            <rect x="5" y="18" width="13" height="2" fill="#451a03" />
          </>
        );

      case 'royalBloodElixir':
        return (
          <>
            {/* Crowned Royal Cainhurst Decanter */}
            <rect x="8" y="2" width="8" height="2" fill="#fbbf24" />
            <rect x="7" y="4" width="2" height="2" fill="#fde047" />
            <rect x="11" y="3" width="2" height="3" fill="#e11d48" />
            <rect x="15" y="4" width="2" height="2" fill="#fde047" />
            <rect x="6" y="8" width="12" height="11" fill="#4c0519" />
            <rect x="5" y="10" width="1" height="7" fill="#fbbf24" />
            <rect x="18" y="10" width="1" height="7" fill="#fbbf24" />
            <rect x="7" y="19" width="10" height="2" fill="#fbbf24" />
            <rect x="7" y="10" width="10" height="9" fill="#e11d48" />
            <rect x="8" y="11" width="3" height="6" fill="#fda4af" />
            <rect x="11" y="13" width="4" height="2" fill="#fde047" />
          </>
        );

      case 'cainhurstCrest':
        return (
          <>
            {/* Silver Vileblood Crest Emblem */}
            <rect x="10" y="3" width="4" height="2" fill="#e2e8f0" />
            <rect x="7" y="5" width="10" height="2" fill="#cbd5e1" />
            <rect x="6" y="7" width="12" height="8" fill="#64748b" />
            <rect x="7" y="8" width="10" height="6" fill="#94a3b8" />
            <rect x="8" y="15" width="8" height="3" fill="#475569" />
            <rect x="10" y="18" width="4" height="2" fill="#334155" />
            {/* Crimson Wing Insignia */}
            <rect x="11" y="7" width="2" height="9" fill="#e11d48" />
            <rect x="8" y="9" width="8" height="2" fill="#fb7185" />
            <rect x="11" y="10" width="2" height="2" fill="#ffffff" />
          </>
        );

      case 'moonPerfume':
        return (
          <>
            {/* Faceted Moonflower Perfume Bottle */}
            <rect x="10" y="2" width="4" height="2" fill="#f3e8ff" />
            <rect x="9" y="4" width="6" height="2" fill="#c084fc" />
            <rect x="7" y="7" width="10" height="2" fill="#e9d5ff" />
            <rect x="5" y="9" width="14" height="9" fill="#7e22ce" />
            <rect x="6" y="10" width="12" height="7" fill="#a855f7" />
            <rect x="7" y="11" width="4" height="5" fill="#d8b4fe" />
            <rect x="8" y="12" width="2" height="3" fill="#ffffff" />
            <rect x="17" y="6" width="2" height="2" fill="#f3e8ff" />
            <rect x="7" y="18" width="10" height="2" fill="#c084fc" />
          </>
        );

      case 'lumen':
        return (
          <>
            {/* Cyan-White Star Glow */}
            <rect x="5" y="5" width="2" height="2" fill="#67e8f4" opacity="0.5" />
            <rect x="17" y="6" width="2" height="2" fill="#a5f3fc" opacity="0.6" />
            {/* Stem */}
            <rect x="11" y="13" width="2" height="8" fill="#15803d" />
            <rect x="9" y="16" width="2" height="2" fill="#22c55e" />
            <rect x="13" y="17" width="2" height="2" fill="#166534" />
            {/* Star Petals */}
            <rect x="10" y="3" width="4" height="4" fill="#cffafe" />
            <rect x="11" y="4" width="2" height="3" fill="#ffffff" />
            <rect x="5" y="7" width="5" height="4" fill="#a5f3fc" />
            <rect x="14" y="7" width="5" height="4" fill="#a5f3fc" />
            <rect x="7" y="11" width="4" height="3" fill="#67e8f4" />
            <rect x="13" y="11" width="4" height="3" fill="#67e8f4" />
            {/* Center Core */}
            <rect x="10" y="7" width="4" height="4" fill="#22d3ee" />
            <rect x="11" y="8" width="2" height="2" fill="#ffffff" />
          </>
        );

      case 'bloodRose':
        return (
          <>
            {/* Thorny Stem */}
            <rect x="11" y="13" width="2" height="9" fill="#14532d" />
            <rect x="9" y="15" width="2" height="1" fill="#dc2626" />
            <rect x="13" y="18" width="2" height="1" fill="#dc2626" />
            <rect x="8" y="16" width="3" height="2" fill="#166534" />
            <rect x="13" y="14" width="3" height="2" fill="#166534" />
            {/* Rose Outer Petals */}
            <rect x="7" y="4" width="10" height="8" fill="#881337" />
            <rect x="8" y="3" width="8" height="2" fill="#be123c" />
            <rect x="6" y="6" width="2" height="5" fill="#9f1239" />
            <rect x="16" y="6" width="2" height="5" fill="#9f1239" />
            <rect x="8" y="11" width="8" height="2" fill="#4c0519" />
            {/* Layered Swirl Petals */}
            <rect x="9" y="5" width="6" height="5" fill="#e11d48" />
            <rect x="10" y="6" width="4" height="3" fill="#fb7185" />
            <rect x="11" y="7" width="2" height="2" fill="#4c0519" />
            {/* Blood Drop */}
            <rect x="15" y="11" width="1" height="2" fill="#ef4444" />
          </>
        );

      case 'moonFlower':
        return (
          <>
            {/* Silver-Violet Moonlight Halo */}
            <rect x="4" y="4" width="16" height="12" fill="#7e22ce" opacity="0.18" />
            <rect x="6" y="3" width="1" height="1" fill="#e9d5ff" />
            <rect x="18" y="5" width="1" height="1" fill="#f3e8ff" />
            {/* Stem */}
            <rect x="11" y="13" width="2" height="8" fill="#3b0764" />
            <rect x="9" y="17" width="2" height="2" fill="#6b21a8" />
            {/* Crescent & Silvery Violet Petals */}
            <rect x="9" y="3" width="6" height="3" fill="#f3e8ff" />
            <rect x="6" y="6" width="4" height="5" fill="#d8b4fe" />
            <rect x="14" y="6" width="4" height="5" fill="#d8b4fe" />
            <rect x="8" y="10" width="8" height="3" fill="#a855f7" />
            <rect x="10" y="6" width="4" height="4" fill="#c084fc" />
            <rect x="11" y="7" width="2" height="2" fill="#ffffff" />
          </>
        );

      case 'umbilicalCord':
        return (
          <>
            {/* Eldritch Cosmic Aura */}
            <rect x="3" y="4" width="18" height="16" fill="#581c87" opacity="0.22" />
            <rect x="5" y="4" width="2" height="2" fill="#c084fc" opacity="0.7" />
            <rect x="18" y="16" width="2" height="2" fill="#a855f7" opacity="0.7" />
            {/* Twisted Organic Cord Body */}
            <rect x="5" y="15" width="4" height="4" fill="#581c87" />
            <rect x="7" y="12" width="5" height="5" fill="#7f1d1d" />
            <rect x="10" y="9" width="5" height="5" fill="#991b1b" />
            <rect x="13" y="6" width="5" height="5" fill="#6b21a8" />
            <rect x="15" y="4" width="3" height="4" fill="#4c1d95" />
            {/* Ribbed Fleshy Highlights & Eyes on the Inside */}
            <rect x="8" y="13" width="2" height="2" fill="#f43f5e" />
            <rect x="11" y="10" width="2" height="2" fill="#e9d5ff" />
            <rect x="12" y="10" width="1" height="1" fill="#09090b" />
            <rect x="14" y="7" width="2" height="2" fill="#d8b4fe" />
            <rect x="15" y="7" width="1" height="1" fill="#09090b" />
            <rect x="6" y="16" width="2" height="1" fill="#c084fc" />
          </>
        );

      case 'herb':
        return (
          <>
            {/* Tied Herb Leaves Bundle */}
            <rect x="6" y="11" width="4" height="7" fill="#15803d" />
            <rect x="10" y="6" width="4" height="13" fill="#16a34a" />
            <rect x="14" y="9" width="4" height="9" fill="#166534" />
            <rect x="8" y="7" width="2" height="5" fill="#4ade80" />
            <rect x="13" y="4" width="2" height="6" fill="#22c55e" />
            <rect x="11" y="5" width="2" height="4" fill="#86efac" />
            {/* Twine Wrap */}
            <rect x="8" y="15" width="8" height="2" fill="#a16207" />
            <rect x="9" y="15" width="2" height="2" fill="#ca8a04" />
          </>
        );

      case 'bread':
        return (
          <>
            {/* Stale Crusty Bread Loaf */}
            <rect x="4" y="10" width="16" height="7" fill="#92400e" />
            <rect x="5" y="8" width="14" height="3" fill="#b45309" />
            <rect x="7" y="7" width="10" height="2" fill="#d97706" />
            {/* Scored Crust Cuts */}
            <rect x="8" y="9" width="2" height="3" fill="#78350f" />
            <rect x="12" y="9" width="2" height="3" fill="#78350f" />
            <rect x="15" y="10" width="2" height="2" fill="#78350f" />
            <rect x="6" y="11" width="2" height="2" fill="#f59e0b" opacity="0.65" />
            <rect x="4" y="16" width="16" height="2" fill="#451a03" />
          </>
        );

      case 'locket':
        return (
          <>
            {/* Chain */}
            <rect x="9" y="3" width="6" height="1" fill="#eab308" />
            <rect x="8" y="4" width="1" height="3" fill="#ca8a04" />
            <rect x="15" y="4" width="1" height="3" fill="#ca8a04" />
            {/* Ornate Antique Music Box / Locket */}
            <rect x="6" y="7" width="12" height="12" fill="#a16207" />
            <rect x="7" y="8" width="10" height="10" fill="#eab308" />
            <rect x="8" y="9" width="8" height="8" fill="#713f12" />
            {/* Crimson Center Jewel */}
            <rect x="10" y="11" width="4" height="4" fill="#dc2626" />
            <rect x="11" y="12" width="1" height="1" fill="#fca5a5" />
            <rect x="7" y="7" width="10" height="1" fill="#fef08a" />
          </>
        );

      case 'lumenSeed':
      case 'bloodRoseSeed':
      case 'moonFlowerSeed':
      case 'bloodHerbSeed':
      case 'subterraneanFruitSeed': {
        const seedColor =
          itemKey === 'lumenSeed'
            ? '#67e8f4'
            : itemKey === 'bloodRoseSeed'
            ? '#f43f5e'
            : itemKey === 'moonFlowerSeed'
            ? '#c084fc'
            : itemKey === 'bloodHerbSeed'
            ? '#4ade80'
            : '#fb923c';
        const pouchTrim =
          itemKey === 'lumenSeed'
            ? '#0891b2'
            : itemKey === 'bloodRoseSeed'
            ? '#9f1239'
            : itemKey === 'moonFlowerSeed'
            ? '#6b21a8'
            : itemKey === 'bloodHerbSeed'
            ? '#166534'
            : '#9a3412';
        return (
          <>
            {/* Linen Seed Pouch */}
            <rect x="9" y="4" width="6" height="3" fill="#78350f" />
            <rect x="8" y="7" width="8" height="1" fill={pouchTrim} />
            <rect x="6" y="8" width="12" height="11" fill="#451a03" />
            <rect x="7" y="9" width="10" height="9" fill="#78350f" />
            {/* Glowing Seed Crest */}
            <rect x="10" y="11" width="4" height="5" fill={seedColor} />
            <rect x="11" y="12" width="2" height="2" fill="#ffffff" opacity="0.8" />
          </>
        );
      }

      case 'subterraneanFruit':
        return (
          <>
            {/* Leaf & Stem */}
            <rect x="11" y="3" width="2" height="4" fill="#15803d" />
            <rect x="13" y="4" width="4" height="2" fill="#22c55e" />
            <rect x="8" y="5" width="3" height="2" fill="#166534" />
            {/* Glossy Crimson Underground Fruit */}
            <rect x="7" y="7" width="10" height="11" fill="#9f1239" />
            <rect x="6" y="9" width="12" height="7" fill="#be123c" />
            <rect x="8" y="8" width="8" height="9" fill="#e11d48" />
            <rect x="9" y="9" width="2" height="3" fill="#fda4af" />
            <rect x="14" y="14" width="2" height="2" fill="#4c0519" />
          </>
        );

      case 'boneMeal':
        return (
          <>
            {/* Bone Flour Sack */}
            <rect x="8" y="3" width="8" height="2" fill="#a8a29e" />
            <rect x="9" y="5" width="6" height="2" fill="#57534e" />
            <rect x="6" y="7" width="12" height="12" fill="#d6d3d1" />
            <rect x="7" y="8" width="10" height="10" fill="#f5f5f4" />
            {/* Crossed Bone Emblem */}
            <rect x="9" y="11" width="6" height="2" fill="#57534e" />
            <rect x="8" y="10" width="2" height="4" fill="#78716c" />
            <rect x="14" y="10" width="2" height="4" fill="#78716c" />
            <rect x="6" y="18" width="12" height="2" fill="#78716c" />
          </>
        );

      case 'hoe':
        return (
          <>
            {/* Wooden Handle */}
            <rect x="15" y="4" width="2" height="2" fill="#92400e" />
            <rect x="13" y="6" width="2" height="2" fill="#b45309" />
            <rect x="11" y="8" width="2" height="2" fill="#92400e" />
            <rect x="9" y="10" width="2" height="2" fill="#b45309" />
            <rect x="7" y="12" width="2" height="2" fill="#92400e" />
            <rect x="5" y="14" width="2" height="2" fill="#78350f" />
            {/* Steel Hoe Blade */}
            <rect x="14" y="7" width="4" height="2" fill="#94a3b8" />
            <rect x="16" y="9" width="3" height="4" fill="#cbd5e1" />
            <rect x="17" y="12" width="2" height="2" fill="#e2e8f0" />
          </>
        );

      case 'wetSoil':
        return (
          <>
            {/* Dark Rich Wet Furrowed Soil */}
            <rect x="3" y="12" width="18" height="8" fill="#1c120d" />
            <rect x="4" y="13" width="16" height="2" fill="#2e1e15" />
            <rect x="4" y="16" width="16" height="2" fill="#291a12" />
            {/* Water Sheen Sparkles */}
            <rect x="6" y="13" width="3" height="1" fill="#60a5fa" opacity="0.7" />
            <rect x="14" y="16" width="4" height="1" fill="#93c5fd" opacity="0.6" />
          </>
        );

      case 'tilledSoil':
        return (
          <>
            {/* Dry Furrowed Tilled Soil */}
            <rect x="3" y="12" width="18" height="8" fill="#451a03" />
            <rect x="4" y="13" width="16" height="2" fill="#78350f" />
            <rect x="4" y="16" width="16" height="2" fill="#713f12" />
            <rect x="6" y="14" width="12" height="1" fill="#451a03" />
          </>
        );

      case 'vermin':
        return (
          <>
            {/* Dark Crimson Bloodborne Vermin Centipede */}
            <rect x="4" y="14" width="3" height="3" fill="#7f1d1d" />
            <rect x="6" y="11" width="4" height="4" fill="#991b1b" />
            <rect x="9" y="8" width="5" height="4" fill="#b91c1c" />
            <rect x="13" y="6" width="5" height="4" fill="#dc2626" />
            <rect x="16" y="5" width="3" height="3" fill="#450a0a" />
            {/* Segmented Chitin Highlights */}
            <rect x="7" y="12" width="2" height="2" fill="#f87171" />
            <rect x="10" y="9" width="2" height="2" fill="#fca5a5" />
            <rect x="14" y="7" width="2" height="2" fill="#fda4af" />
            {/* Chitin Legs & Mandibles */}
            <rect x="5" y="17" width="1" height="2" fill="#450a0a" />
            <rect x="8" y="15" width="1" height="2" fill="#450a0a" />
            <rect x="11" y="12" width="1" height="2" fill="#450a0a" />
            <rect x="14" y="10" width="1" height="2" fill="#450a0a" />
            <rect x="18" y="4" width="2" height="1" fill="#fb7185" />
            <rect x="19" y="6" width="2" height="1" fill="#fb7185" />
          </>
        );

      case 'bloodDregs':
        return (
          <>
            {/* Blood Dregs — Crimson Vileblood Pearl/Droplet with Subtle Pale Eye */}
            <rect x="11" y="3" width="2" height="2" fill="#fda4af" />
            <rect x="10" y="5" width="4" height="3" fill="#e11d48" />
            <rect x="8" y="8" width="8" height="4" fill="#be123c" />
            <rect x="7" y="12" width="10" height="5" fill="#9f1239" />
            <rect x="8" y="17" width="8" height="3" fill="#881337" />
            <rect x="10" y="20" width="4" height="1" fill="#4c0519" />
            {/* Crystalline Crimson Highlight */}
            <rect x="9" y="10" width="2" height="5" fill="#fb7185" />
            <rect x="10" y="9" width="1" height="2" fill="#ffe4e6" />
            {/* Faint Echo Pupil Inside Droplet */}
            <rect x="11" y="13" width="3" height="2" fill="#fecdd3" opacity="0.85" />
            <rect x="12" y="13" width="1" height="2" fill="#4c0519" />
          </>
        );

      case 'dreamNote':
        return (
          <>
            {/* Tattered parchment note stained with violet ink & crimson smudge */}
            <rect x="5" y="4" width="14" height="16" fill="#d6d3d1" />
            <rect x="6" y="3" width="12" height="1" fill="#a8a29e" />
            <rect x="6" y="20" width="12" height="1" fill="#78716c" />
            <rect x="7" y="7" width="9" height="1" fill="#4c1d95" />
            <rect x="7" y="10" width="10" height="1" fill="#3b0764" />
            <rect x="7" y="13" width="7" height="1" fill="#581c87" />
            <rect x="7" y="16" width="8" height="1" fill="#7f1d1d" />
            <rect x="15" y="15" width="3" height="3" fill="#991b1b" />
            <rect x="16" y="16" width="1" height="1" fill="#fca5a5" />
          </>
        );

      case 'bloodPetal':
        return (
          <>
            {/* Dried crimson blood petal */}
            <rect x="11" y="4" width="4" height="3" fill="#9f1239" />
            <rect x="8" y="7" width="9" height="4" fill="#881337" />
            <rect x="6" y="11" width="10" height="5" fill="#7f1d1d" />
            <rect x="8" y="16" width="6" height="3" fill="#4c0519" />
            <rect x="11" y="19" width="2" height="2" fill="#450a0a" />
            <rect x="10" y="8" width="2" height="4" fill="#fb7185" opacity="0.8" />
            <rect x="9" y="12" width="1" height="3" fill="#fda4af" opacity="0.7" />
          </>
        );

      case 'ariannaBlood':
        return (
          <>
            <rect x="10" y="3" width="4" height="2" fill="#d97706" />
            <rect x="9" y="5" width="6" height="2" fill="#f8fafc" opacity="0.75" />
            <rect x="7" y="7" width="10" height="12" fill="#4c0519" />
            <rect x="8" y="8" width="8" height="10" fill="#be123c" />
            <rect x="8" y="12" width="8" height="6" fill="#e11d48" />
            <rect x="9" y="9" width="2" height="6" fill="#fda4af" opacity="0.85" />
            <rect x="14" y="10" width="1" height="2" fill="#ffe4e6" />
            <rect x="8" y="19" width="8" height="2" fill="#881337" />
          </>
        );

      case 'adellaBlood':
        return (
          <>
            <rect x="10" y="3" width="4" height="2" fill="#e2e8f0" />
            <rect x="9" y="5" width="6" height="2" fill="#94a3b8" />
            <rect x="7" y="7" width="10" height="12" fill="#3b0764" />
            <rect x="8" y="8" width="8" height="10" fill="#9f1239" />
            <rect x="9" y="10" width="6" height="6" fill="#c084fc" opacity="0.45" />
            <rect x="11" y="9" width="2" height="8" fill="#fef3c7" opacity="0.75" />
            <rect x="8" y="13" width="8" height="2" fill="#fef3c7" opacity="0.65" />
            <rect x="8" y="19" width="8" height="2" fill="#4c0519" />
          </>
        );

      case 'brainFluid':
        return (
          <>
            <rect x="9" y="3" width="6" height="2" fill="#64748b" />
            <rect x="8" y="5" width="8" height="3" fill="#cbd5e1" opacity="0.65" />
            <rect x="6" y="8" width="12" height="11" fill="#0f172a" />
            <rect x="7" y="9" width="10" height="9" fill="#38bdf8" opacity="0.55" />
            <rect x="8" y="11" width="8" height="6" fill="#bae6fd" opacity="0.7" />
            <rect x="10" y="10" width="2" height="2" fill="#e0f2fe" />
            <rect x="13" y="13" width="2" height="2" fill="#f0f9ff" />
            <rect x="8" y="19" width="8" height="2" fill="#334155" />
          </>
        );

      case 'silverWhistle':
        return (
          <>
            {/* Silver Hunter Whistle with Saw-Tooth Etching & Cord Ring */}
            <rect x="4" y="9" width="3" height="6" fill="#94a3b8" />
            <rect x="5" y="10" width="1" height="4" fill="#0f172a" />
            <rect x="7" y="10" width="9" height="4" fill="#cbd5e1" />
            <rect x="8" y="9" width="7" height="1" fill="#e2e8f0" />
            <rect x="16" y="9" width="4" height="6" fill="#94a3b8" />
            <rect x="17" y="10" width="2" height="4" fill="#e2e8f0" />
            <rect x="11" y="10" width="2" height="2" fill="#334155" />
            <rect x="9" y="14" width="6" height="1" fill="#64748b" />
            <rect x="19" y="7" width="1" height="2" fill="#38bdf8" opacity="0.75" />
          </>
        );

      case 'sinisterBell':
        return (
          <>
            {/* Cainhurst Sinister Silver & Crimson Resonant Bell */}
            <rect x="11" y="3" width="2" height="2" fill="#94a3b8" />
            <rect x="9" y="5" width="6" height="2" fill="#cbd5e1" />
            <rect x="7" y="7" width="10" height="4" fill="#475569" />
            <rect x="6" y="11" width="12" height="5" fill="#64748b" />
            <rect x="5" y="16" width="14" height="2" fill="#cbd5e1" />
            <rect x="8" y="8" width="2" height="7" fill="#e2e8f0" opacity="0.8" />
            <rect x="11" y="9" width="2" height="5" fill="#e11d48" />
            <rect x="11" y="18" width="2" height="3" fill="#be123c" />
            <rect x="4" y="9" width="1" height="2" fill="#fb7185" opacity="0.8" />
            <rect x="19" y="9" width="1" height="2" fill="#fb7185" opacity="0.8" />
          </>
        );

      case 'basicBandage':
        return (
          <>
            {/* Plain Rolled Linen Bandage */}
            <rect x="5" y="9" width="12" height="9" fill="#d6d3d1" />
            <rect x="7" y="7" width="10" height="3" fill="#f5f5f4" />
            <rect x="4" y="11" width="3" height="7" fill="#a8a29e" />
            <rect x="17" y="11" width="3" height="5" fill="#e7e5e4" />
            <rect x="8" y="12" width="8" height="2" fill="#a8a29e" />
            <rect x="11" y="11" width="2" height="4" fill="#b91c1c" opacity="0.8" />
            <rect x="10" y="12" width="4" height="2" fill="#b91c1c" opacity="0.8" />
          </>
        );

      case 'coldbloodFlowerbud':
        return (
          <>
            {/* Pale Frost-Luminous Dream Flowerbud */}
            <rect x="5" y="6" width="2" height="2" fill="#bae6fd" opacity="0.7" />
            <rect x="17" y="5" width="2" height="2" fill="#e0f2fe" opacity="0.7" />
            <rect x="11" y="14" width="2" height="7" fill="#334155" />
            <rect x="9" y="16" width="2" height="2" fill="#475569" />
            <rect x="13" y="17" width="2" height="2" fill="#475569" />
            <rect x="9" y="5" width="6" height="9" fill="#7dd3fc" />
            <rect x="8" y="7" width="8" height="6" fill="#bae6fd" />
            <rect x="10" y="4" width="4" height="8" fill="#e0f2fe" />
            <rect x="11" y="6" width="2" height="5" fill="#ffffff" />
            <rect x="10" y="12" width="4" height="2" fill="#0284c7" />
          </>
        );

      case 'tearStone':
        return (
          <>
            {/* Luminous Blood-Crimson Teardrop Stone */}
            <rect x="11" y="3" width="2" height="2" fill="#fecdd3" />
            <rect x="10" y="5" width="4" height="3" fill="#e11d48" />
            <rect x="8" y="8" width="8" height="5" fill="#be123c" />
            <rect x="7" y="13" width="10" height="4" fill="#9f1239" />
            <rect x="8" y="17" width="8" height="2" fill="#881337" />
            <rect x="10" y="19" width="4" height="1" fill="#4c0519" />
            <rect x="9" y="10" width="2" height="5" fill="#fda4af" />
            <rect x="10" y="9" width="2" height="2" fill="#ffffff" />
            <rect x="15" y="7" width="2" height="2" fill="#fde68a" opacity="0.7" />
          </>
        );

      case 'frozenBloodDreg':
        return (
          <>
            {/* Frost-Cased Crimson Blood Dreg */}
            <rect x="5" y="7" width="2" height="2" fill="#7dd3fc" opacity="0.8" />
            <rect x="17" y="6" width="2" height="2" fill="#bae6fd" opacity="0.8" />
            <rect x="11" y="3" width="2" height="2" fill="#e0f2fe" />
            <rect x="9" y="5" width="6" height="3" fill="#38bdf8" />
            <rect x="7" y="8" width="10" height="9" fill="#0ea5e9" opacity="0.85" />
            <rect x="8" y="9" width="8" height="7" fill="#be123c" />
            <rect x="9" y="10" width="6" height="5" fill="#e11d48" />
            <rect x="10" y="10" width="2" height="3" fill="#ffe4e6" />
            <rect x="8" y="17" width="8" height="2" fill="#7dd3fc" />
            <rect x="10" y="19" width="4" height="1" fill="#0284c7" />
          </>
        );

      case 'cainhurstSnowRosePetal':
        return (
          <>
            {/* Silver-Frosted Cainhurst Snow Rose Petal */}
            <rect x="11" y="4" width="4" height="3" fill="#e11d48" />
            <rect x="8" y="7" width="9" height="4" fill="#be123c" />
            <rect x="6" y="11" width="10" height="5" fill="#9f1239" />
            <rect x="8" y="16" width="6" height="3" fill="#4c0519" />
            <rect x="10" y="6" width="4" height="2" fill="#e0f2fe" opacity="0.85" />
            <rect x="7" y="10" width="2" height="3" fill="#f8fafc" opacity="0.8" />
            <rect x="15" y="12" width="2" height="2" fill="#bae6fd" opacity="0.85" />
            <rect x="11" y="11" width="2" height="3" fill="#fb7185" />
          </>
        );

      case 'hunterOathCharm':
        return (
          <>
            {/* Hunter Oath Silver Charm Entwined with White Dream Blossom */}
            <rect x="6" y="5" width="2" height="2" fill="#bae6fd" opacity="0.8" />
            <rect x="16" y="5" width="2" height="2" fill="#fef08a" opacity="0.8" />
            <rect x="9" y="2" width="6" height="2" fill="#cbd5e1" />
            <rect x="11" y="4" width="2" height="3" fill="#94a3b8" />
            <rect x="7" y="7" width="10" height="12" fill="#334155" />
            <rect x="8" y="8" width="8" height="10" fill="#cbd5e1" />
            <rect x="10" y="9" width="4" height="8" fill="#1e293b" />
            {/* White Lumen Blossom */}
            <rect x="10" y="10" width="4" height="4" fill="#ffffff" />
            <rect x="9" y="11" width="6" height="2" fill="#e0f2fe" />
            <rect x="11" y="9" width="2" height="6" fill="#67e8f4" opacity="0.85" />
            <rect x="11" y="11" width="2" height="2" fill="#fef08a" />
          </>
        );

      case 'ringOfBetrothal':
        return (
          <>
            {/* Cainhurst Ring of Betrothal — Silver/Gold Band & Crimson Ruby */}
            <rect x="7" y="5" width="2" height="2" fill="#fde047" opacity="0.85" />
            <rect x="15" y="5" width="2" height="2" fill="#fda4af" opacity="0.85" />
            <rect x="9" y="4" width="6" height="5" fill="#fbbf24" />
            <rect x="10" y="5" width="4" height="3" fill="#e11d48" />
            <rect x="11" y="5" width="1" height="1" fill="#ffffff" />
            <rect x="6" y="9" width="12" height="3" fill="#cbd5e1" />
            <rect x="5" y="11" width="3" height="6" fill="#94a3b8" />
            <rect x="16" y="11" width="3" height="6" fill="#94a3b8" />
            <rect x="6" y="17" width="12" height="3" fill="#cbd5e1" />
            <rect x="8" y="10" width="8" height="7" fill="#09090b" opacity="0.65" />
            <rect x="9" y="18" width="6" height="1" fill="#fbbf24" />
          </>
        );

      case 'thickBeastBlood':
        return (
          <>
            <rect x="8" y="3" width="8" height="2" fill="#78350f" />
            <rect x="9" y="5" width="6" height="3" fill="#9ca3af" />
            <rect x="6" y="8" width="12" height="12" fill="#3f0a13" />
            <rect x="7" y="9" width="10" height="10" fill="#7f1d1d" />
            <rect x="7" y="13" width="10" height="6" fill="#450a0a" />
            <rect x="8" y="10" width="2" height="6" fill="#ef4444" opacity="0.65" />
            <rect x="12" y="12" width="3" height="3" fill="#991b1b" />
          </>
        );

      case 'salineTincture':
        return (
          <>
            <rect x="9" y="3" width="6" height="2" fill="#a8a29e" />
            <rect x="10" y="5" width="4" height="3" fill="#cbd5e1" />
            <rect x="7" y="8" width="10" height="12" fill="#0c4a6e" />
            <rect x="8" y="9" width="8" height="10" fill="#38bdf8" opacity="0.85" />
            <rect x="8" y="9" width="8" height="3" fill="#e0f2fe" />
            <rect x="9" y="12" width="2" height="5" fill="#bae6fd" />
            <rect x="7" y="18" width="10" height="2" fill="#0369a1" />
          </>
        );

      case 'usedGlassVial':
        return (
          <>
            <rect x="9" y="3" width="6" height="2" fill="#78716c" />
            <rect x="10" y="5" width="4" height="3" fill="#94a3b8" />
            <rect x="7" y="8" width="10" height="12" fill="#334155" />
            <rect x="8" y="9" width="8" height="9" fill="#0f172a" opacity="0.82" />
            <rect x="8" y="16" width="8" height="2" fill="#38bdf8" opacity="0.38" />
            <rect x="9" y="10" width="1" height="5" fill="#cbd5e1" opacity="0.6" />
            <rect x="7" y="18" width="10" height="2" fill="#475569" />
          </>
        );

      case 'boneMarrowAsh':
        return (
          <>
            <rect x="8" y="5" width="8" height="2" fill="#78716c" />
            <rect x="6" y="7" width="12" height="12" fill="#44403c" />
            <rect x="7" y="8" width="10" height="10" fill="#d6d3d1" />
            <rect x="8" y="12" width="8" height="5" fill="#a8a29e" />
            <rect x="9" y="10" width="6" height="2" fill="#f5f5f4" />
            <rect x="11" y="13" width="2" height="2" fill="#78716c" />
            <rect x="5" y="18" width="14" height="2" fill="#292524" />
          </>
        );

      case 'nightbloomPetals':
        return (
          <>
            <rect x="6" y="8" width="5" height="6" fill="#312e81" />
            <rect x="13" y="8" width="5" height="6" fill="#3730a3" />
            <rect x="9" y="5" width="6" height="8" fill="#4f46e5" />
            <rect x="10" y="7" width="4" height="5" fill="#818cf8" />
            <rect x="11" y="8" width="2" height="2" fill="#e0e7ff" />
            <rect x="8" y="14" width="8" height="4" fill="#1e1b4b" />
            <rect x="11" y="15" width="2" height="2" fill="#a5b4fc" />
          </>
        );

      case 'craftedSedative':
        return (
          <>
            <rect x="9" y="3" width="6" height="2" fill="#cbd5e1" />
            <rect x="10" y="5" width="4" height="3" fill="#94a3b8" />
            <rect x="6" y="8" width="12" height="12" fill="#1e3a8a" />
            <rect x="7" y="9" width="10" height="10" fill="#60a5fa" />
            <rect x="8" y="10" width="8" height="4" fill="#bae6fd" />
            <rect x="10" y="13" width="4" height="4" fill="#e0f2fe" />
            <rect x="11" y="12" width="2" height="6" fill="#38bdf8" />
          </>
        );

      case 'potentBloodVial':
        return (
          <>
            <rect x="9" y="2" width="6" height="2" fill="#fbbf24" />
            <rect x="10" y="4" width="4" height="3" fill="#e5e7eb" />
            <rect x="5" y="7" width="14" height="13" fill="#4c0519" />
            <rect x="6" y="8" width="12" height="11" fill="#be123c" />
            <rect x="7" y="9" width="10" height="9" fill="#e11d48" />
            <rect x="8" y="10" width="3" height="6" fill="#fda4af" />
            <rect x="11" y="12" width="4" height="2" fill="#ffffff" />
            <rect x="12" y="11" width="2" height="4" fill="#ffffff" />
          </>
        );

      case 'antidoteTonic':
        return (
          <>
            <rect x="9" y="3" width="6" height="2" fill="#78350f" />
            <rect x="10" y="5" width="4" height="3" fill="#a8a29e" />
            <rect x="6" y="8" width="12" height="12" fill="#064e3b" />
            <rect x="7" y="9" width="10" height="10" fill="#10b981" />
            <rect x="8" y="10" width="3" height="6" fill="#6ee7b7" />
            <rect x="12" y="11" width="4" height="6" fill="#047857" />
            <rect x="9" y="14" width="6" height="2" fill="#ecfdf5" />
          </>
        );

      case 'frenzySuppressant':
        return (
          <>
            <rect x="8" y="2" width="8" height="2" fill="#e9d5ff" opacity="0.8" />
            <rect x="9" y="4" width="6" height="2" fill="#fbbf24" />
            <rect x="10" y="6" width="4" height="2" fill="#cbd5e1" />
            <rect x="5" y="8" width="14" height="12" fill="#2e1065" />
            <rect x="6" y="9" width="12" height="10" fill="#6d28d9" />
            <rect x="7" y="10" width="10" height="8" fill="#8b5cf6" />
            <rect x="8" y="10" width="2" height="6" fill="#ddd6fe" />
            <rect x="10" y="12" width="4" height="4" fill="#fde047" />
          </>
        );

      case 'iosefkaBloodVial':
        return (
          <>
            {/* Refined White-Gold Healing Church Clinic Vial */}
            <rect x="5" y="7" width="1" height="2" fill="#bae6fd" opacity="0.8" />
            <rect x="18" y="6" width="2" height="2" fill="#fef3c7" opacity="0.85" />
            <rect x="10" y="2" width="4" height="2" fill="#f8fafc" />
            <rect x="9" y="4" width="6" height="2" fill="#e2e8f0" />
            <rect x="10" y="6" width="4" height="2" fill="#94a3b8" />
            <rect x="7" y="8" width="10" height="12" fill="#1e293b" />
            <rect x="6" y="10" width="1" height="8" fill="#e2e8f0" />
            <rect x="17" y="10" width="1" height="8" fill="#e2e8f0" />
            <rect x="7" y="19" width="10" height="2" fill="#cbd5e1" />
            <rect x="7" y="11" width="10" height="8" fill="#b91c1c" />
            <rect x="8" y="12" width="8" height="6" fill="#e11d48" />
            <rect x="8" y="11" width="3" height="5" fill="#fda4af" />
            <rect x="11" y="9" width="2" height="7" fill="#fef3c7" opacity="0.9" />
            <rect x="9" y="12" width="6" height="2" fill="#fef3c7" opacity="0.85" />
          </>
        );

      default:
        // Untilled Dry Earth Mound
        return (
          <>
            <rect x="4" y="14" width="16" height="5" fill="#292524" />
            <rect x="6" y="12" width="12" height="3" fill="#44403c" />
            <rect x="8" y="11" width="8" height="2" fill="#57534e" />
            <rect x="10" y="13" width="2" height="1" fill="#78716c" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{ imageRendering: 'pixelated' }}
    >
      {renderGrid()}
    </svg>
  );
}
