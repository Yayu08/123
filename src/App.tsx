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
    resetAllGameMemory();
    setEndings(ENDINGS_DATA.map((e) => ({ ...e, unlocked: false })));
    setCgs(CG_GALLERY_DATA.map((c) => ({ ...c, unlocked: c.id === 'guard' })));
    setLoadedStats(null);
    setLoadedLocation(null);
    setLoadedCompanion(null);
    setSelectedEnding(null);
    setShowGallery(false);
    setShowEndings(false);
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
