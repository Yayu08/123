/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { TitleScreen } from './components/TitleScreen';
import { VisualNovelEngine } from './components/VisualNovelEngine';
import { CutsceneGalleryModal } from './components/CutsceneGalleryModal';
import { EndingsListModal } from './components/EndingsListModal';
import { EpilogueModal } from './components/EpilogueModal';
import { CorruptedRealityOverlay } from './components/CorruptedRealityOverlay';
import { ENDINGS_DATA, CG_GALLERY_DATA } from './data/gameData';
import { EndingInfo, CGItem, GameStats, LocationType, CompanionId } from './types/game';
import {
  loadUnlockedEndingsMeta,
  saveUnlockedEndingToMeta,
  loadUnlockedCGsMeta,
  saveUnlockedCGToMeta,
  resetAllGameMemory,
  markSaveJustLoaded,
  clearSaveLoadedFlag,
  CorruptionReason,
  inspectRawLocalStorageTamper,
  markRealityCorrupted,
  clearCorruptedRealityFlag,
} from './utils/saveSystem';
import { resetFourthWallDailyCounts } from './utils/fourthWallEngine';

export default function App() {
  const [gameState, setGameState] = useState<'title' | 'playing'>('title');
  const [endings, setEndings] = useState<EndingInfo[]>(ENDINGS_DATA);
  const [cgs, setCgs] = useState<CGItem[]>(CG_GALLERY_DATA);
  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [showEndings, setShowEndings] = useState<boolean>(false);
  const [selectedEnding, setSelectedEnding] = useState<EndingInfo | null>(null);
  const [loadedStats, setLoadedStats] = useState<GameStats | null>(null);
  const [loadedLocation, setLoadedLocation] = useState<LocationType | null>(null);
  const [loadedCompanion, setLoadedCompanion] = useState<CompanionId | null>(null);
  const [isRealityCorrupted, setIsRealityCorrupted] = useState<boolean>(false);
  const [corruptionReason, setCorruptionReason] = useState<CorruptionReason>('save_checksum');

  const triggerRealityCorruption = (reason: CorruptionReason) => {
    markRealityCorrupted(reason);
    setCorruptionReason(reason);
    setIsRealityCorrupted(true);
    setShowGallery(false);
    setShowEndings(false);
    setSelectedEnding(null);
  };

  // Restore unlocked endings & CGs on boot from localStorage
  useEffect(() => {
    const savedUnlocked = loadUnlockedEndingsMeta();
    if (savedUnlocked.length > 0) {
      setEndings((prev) =>
        prev.map((e) => (savedUnlocked.includes(e.id) ? { ...e, unlocked: true } : e))
      );
    }
    const savedCGs = loadUnlockedCGsMeta();
    if (savedCGs.length > 0) {
      setCgs((prev) =>
        prev.map((c) => (savedCGs.includes(c.id) ? { ...c, unlocked: true } : c))
      );
    }
  }, []);

  // Save & DevTools Tamper Detection (4th Wall Horror)
  useEffect(() => {
    const runSaveIntegrityCheck = () => {
      const check = inspectRawLocalStorageTamper();
      if (check.corrupted) {
        triggerRealityCorruption(check.reason || 'save_checksum');
      }
    };

    runSaveIntegrityCheck();

    const onStorageChange = () => {
      runSaveIntegrityCheck();
    };
    window.addEventListener('storage', onStorageChange);

    const pollTimer = window.setInterval(runSaveIntegrityCheck, 4000);

    // Detect explicit DevTools keyboard shortcuts (using physical e.code so Thai keyboard works too)
    const onKeyDown = (e: KeyboardEvent) => {
      const isF12 = e.code === 'F12' || e.key === 'F12';
      const isInspectCombo =
        (e.ctrlKey || e.metaKey) &&
        (e.shiftKey || e.altKey) &&
        (e.code === 'KeyI' || e.code === 'KeyJ' || e.code === 'KeyC');
      if (isF12 || isInspectCombo) {
        triggerRealityCorruption('devtools');
      }
    };
    window.addEventListener('keydown', onKeyDown, true);

    // Detect DevTools dock jump strictly outside iframes & on desktop to avoid preview false positives
    const inIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();
    const isMobileViewport = window.matchMedia('(max-width: 768px)').matches;
    const baseGapW = window.outerWidth - window.innerWidth;
    const baseGapH = window.outerHeight - window.innerHeight;

    const onResize = () => {
      if (inIframe || isMobileViewport) return;
      const gapW = window.outerWidth - window.innerWidth;
      const gapH = window.outerHeight - window.innerHeight;
      if (gapW - baseGapW >= 180 || gapH - baseGapH >= 180) {
        triggerRealityCorruption('devtools');
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('storage', onStorageChange);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', onResize);
      window.clearInterval(pollTimer);
    };
  }, []);

  const handleUnlockEnding = (id: number) => {
    saveUnlockedEndingToMeta(id);
    setEndings((prev) =>
      prev.map((e) => (e.id === id ? { ...e, unlocked: true } : e))
    );
  };

  const handleUnlockCG = (id: string) => {
    saveUnlockedCGToMeta(id);
    setCgs((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unlocked: true } : c))
    );
  };

  const handleStartNewGame = () => {
    // Cycle count now increments strictly upon reaching an Ending, not on New Game
    clearSaveLoadedFlag();
    resetFourthWallDailyCounts();
    setLoadedStats(null);
    setLoadedLocation(null);
    setLoadedCompanion(null);
    setGameState('playing');
  };

  const handleTrueReset = () => {
    clearCorruptedRealityFlag();
    resetAllGameMemory();
    setIsRealityCorrupted(false);
    setEndings(ENDINGS_DATA.map((e) => ({ ...e, unlocked: false })));
    setCgs(CG_GALLERY_DATA.map((c) => ({ ...c, unlocked: c.id === 'guard' })));
    setLoadedStats(null);
    setLoadedLocation(null);
    setLoadedCompanion(null);
    setSelectedEnding(null);
    setShowGallery(false);
    setShowEndings(false);
    setGameState('title');
  };

  const handleLoadSavedState = (
    stats: GameStats,
    unlockedIds: number[],
    _code?: string,
    location?: LocationType,
    activeCompanion?: CompanionId
  ) => {
    if (unlockedIds.length > 0) {
      setEndings((prev) =>
        prev.map((e) => (unlockedIds.includes(e.id) ? { ...e, unlocked: true } : e))
      );
    }
    markSaveJustLoaded();
    setLoadedStats(stats);
    setLoadedLocation(location || 'cell');
    setLoadedCompanion(activeCompanion || 'hunter');
    setGameState('playing');
  };

  if (isRealityCorrupted) {
    return (
      <CorruptedRealityOverlay
        reason={corruptionReason}
        onTrueReset={handleTrueReset}
      />
    );
  }

  return (
    <div className="w-full h-[100dvh] bg-[#09090b] text-[#f4f4f5] overflow-hidden font-serif">
      {gameState === 'title' ? (
        <TitleScreen
          onStartGame={handleStartNewGame}
          onOpenGallery={() => setShowGallery(true)}
          onOpenEndings={() => setShowEndings(true)}
          onLoadSavedState={handleLoadSavedState}
          onTrueReset={handleTrueReset}
        />
      ) : (
        <VisualNovelEngine
          onReturnToTitle={() => setGameState('title')}
          endings={endings}
          cgs={cgs}
          initialStats={loadedStats}
          initialLocation={loadedLocation}
          initialCompanion={loadedCompanion}
          onUnlockEnding={handleUnlockEnding}
          onUnlockCG={handleUnlockCG}
        />
      )}

      {showGallery && (
        <CutsceneGalleryModal
          cgs={cgs}
          endings={endings}
          onClose={() => setShowGallery(false)}
          onSelectCG={() => {}}
          onReplayEnding={(ending) => {
            setShowGallery(false);
            setSelectedEnding(ending);
          }}
        />
      )}

      {showEndings && (
        <EndingsListModal
          endings={endings}
          onClose={() => setShowEndings(false)}
          onSelectEnding={(ending) => {
            setShowEndings(false);
            setSelectedEnding(ending);
          }}
        />
      )}

      {selectedEnding && (
        <EpilogueModal
          ending={selectedEnding}
          onClose={() => setSelectedEnding(null)}
          onReturnToTitle={() => {
            setSelectedEnding(null);
            setGameState('title');
          }}
        />
      )}
    </div>
  );
}
