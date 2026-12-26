import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, Feather, Lock, Mail, MailOpen, MapPin, ScrollText, X } from 'lucide-react';
import { GameStats } from '../types/game';
import { SECRET_LETTERS, SecretLetter } from '../data/secretLetters';
import { getActiveStoryFlags } from '../data/storyFlags';
import { WORLD_LOCATION_LORE } from '../data/academicShadows';

interface SecretLettersModalProps {
  stats: GameStats;
  onMarkRead: (letterId: string) => void;
  onClose: () => void;
}

export function SecretLettersModal({
  stats,
  onMarkRead,
  onClose,
}: SecretLettersModalProps) {
  const [activeTab, setActiveTab] = useState<'hunter' | 'crow' | 'church' | 'flags' | 'locations'>('hunter');
  const readSet = useMemo(() => new Set(stats.readLetterIds || []), [stats.readLetterIds]);
  const activeFlags = useMemo(() => getActiveStoryFlags(stats.storyFlags), [stats.storyFlags]);

  const tabLetters = useMemo(
    () =>
      activeTab === 'flags' || activeTab === 'locations'
        ? []
        : SECRET_LETTERS.filter((l) => l.sender === activeTab),
    [activeTab]
  );

  const hunterUnread = useMemo(
    () =>
      SECRET_LETTERS.filter(
        (l) => l.sender === 'hunter' && l.isUnlocked(stats) && !readSet.has(l.id)
      ).length,
    [stats, readSet]
  );

  const crowUnread = useMemo(
    () =>
      SECRET_LETTERS.filter(
        (l) => l.sender === 'crow' && l.isUnlocked(stats) && !readSet.has(l.id)
      ).length,
    [stats, readSet]
  );

  const churchUnread = useMemo(
    () =>
      SECRET_LETTERS.filter(
        (l) => l.sender === 'church' && l.isUnlocked(stats) && !readSet.has(l.id)
      ).length,
    [stats, readSet]
  );

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const firstUnlocked = SECRET_LETTERS.find(
      (l) => l.sender === 'hunter' && l.isUnlocked(stats)
    );
    return firstUnlocked?.id ?? null;
  });

  useEffect(() => {
    const inTab = tabLetters.find((l) => l.id === selectedId && l.isUnlocked(stats));
    if (!inTab) {
      const firstUnlocked = tabLetters.find((l) => l.isUnlocked(stats));
      setSelectedId(firstUnlocked?.id ?? null);
    }
  }, [activeTab, tabLetters, selectedId, stats]);

  const selectedLetter: SecretLetter | null = useMemo(() => {
    if (!selectedId) return null;
    const found = tabLetters.find((l) => l.id === selectedId);
    if (!found || !found.isUnlocked(stats)) return null;
    return found;
  }, [selectedId, tabLetters, stats]);

  useEffect(() => {
    if (selectedLetter && !readSet.has(selectedLetter.id)) {
      onMarkRead(selectedLetter.id);
    }
  }, [selectedLetter, readSet, onMarkRead]);

  const handleSelectLetter = (letter: SecretLetter) => {
    if (!letter.isUnlocked(stats)) return;
    setSelectedId(letter.id);
    if (!readSet.has(letter.id)) {
      onMarkRead(letter.id);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-4xl w-full max-h-[85dvh] sm:h-[84dvh] bg-[#0e0b0c] border border-amber-900/60 rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="sticky top-0 z-50 px-4 sm:px-5 py-3 sm:py-4 bg-[#140e10]/95 backdrop-blur-md border-b border-amber-900/40 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Mail className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold text-amber-100 tracking-wide truncate">
                กล่องจดหมายลับแห่งยาร์แธม
              </h2>
              <p className="text-[11px] sm:text-xs text-stone-400 truncate">
                มุมมองลับจากเศษกระดาษใต้ซี่กรงของนักล่า และสาส์นตราขี้ผึ้งจากอีกาโลหิต
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดกล่องจดหมายลับ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-400 hover:text-amber-200 transition-colors cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-5 border-b border-stone-800 bg-[#120d0e] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('hunter')}
            className={`min-h-[44px] px-1.5 sm:px-3 py-2.5 text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'hunter'
                ? 'border-amber-500 text-amber-200 bg-amber-950/30'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <MailOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">นักล่า</span>
            {hunterUnread > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-red-600 text-white rounded-full">
                {hunterUnread}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('crow')}
            className={`px-1.5 sm:px-3 py-3 text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'crow'
                ? 'border-rose-500 text-rose-200 bg-rose-950/30'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Feather className="w-4 h-4 shrink-0" />
            <span className="truncate">อีกาโลหิต</span>
            {crowUnread > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-600 text-white rounded-full">
                {crowUnread}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('church')}
            className={`px-1.5 sm:px-3 py-3 text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'church'
                ? 'border-slate-400 text-slate-100 bg-slate-900/60'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <ScrollText className="w-4 h-4 shrink-0" />
            <span className="truncate">เอกสารลับ</span>
            {churchUnread > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-slate-500 text-white rounded-full">
                {churchUnread}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('flags')}
            className={`px-1.5 sm:px-3 py-3 text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'flags'
                ? 'border-sky-500 text-sky-200 bg-sky-950/30'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Bookmark className="w-4 h-4 shrink-0" />
            <span className="truncate">เส้นเรื่อง ({activeFlags.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('locations')}
            className={`px-1.5 sm:px-3 py-3 text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'locations'
                ? 'border-emerald-500 text-emerald-200 bg-emerald-950/25'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="truncate">สถานที่</span>
          </button>
        </div>

        {/* Body */}
        {activeTab === 'locations' ? (
          <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 bg-[radial-gradient(circle_at_top,rgba(18,24,28,0.45),rgba(10,8,9,0.98))]">
            <div className="max-w-2xl mx-auto space-y-3">
              <div className="text-xs text-stone-400 pb-2 border-b border-stone-800/80">
                บันทึกชื่อและบรรยากาศของสถานที่สำคัญในยาร์นัม — สถานที่เงาบางแห่งยังไม่เปิดให้เดินเข้าไปสำรวจโดยตรงในตอนนี้
              </div>
              {WORLD_LOCATION_LORE.map((loc) => (
                <div
                  key={loc.id}
                  className={`p-4 border space-y-1.5 ${
                    loc.status === 'active'
                      ? 'bg-emerald-950/15 border-emerald-900/50'
                      : loc.status === 'restricted'
                      ? 'bg-amber-950/15 border-amber-900/50'
                      : 'bg-slate-950/60 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-stone-100">{loc.name}</div>
                      <div className="text-[11px] font-mono text-stone-400">{loc.subtitle}</div>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 text-[10px] font-mono border ${
                        loc.status === 'active'
                          ? 'border-emerald-700/70 text-emerald-300 bg-emerald-950/40'
                          : loc.status === 'restricted'
                          ? 'border-amber-700/70 text-amber-300 bg-amber-950/40'
                          : 'border-slate-600/70 text-slate-300 bg-slate-900/60'
                      }`}
                    >
                      {loc.roleLabel}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-stone-300 font-serif">
                    {loc.atmosphere}
                  </p>
                  <p className="text-[11px] text-stone-500 pt-1">{loc.notesHint}</p>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'flags' ? (
          <div className="flex-1 min-h-0 overflow-y-auto p-6 bg-[radial-gradient(circle_at_top,rgba(20,28,40,0.45),rgba(10,8,9,0.98))]">
            {activeFlags.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center text-sm text-stone-500">
                ยังไม่มีธงเหตุการณ์สำคัญ — การเลือกคำตอบในอีเวนต์ลับและฉากหึงหวงจะถูกบันทึกไว้ที่นี่และส่งผลต่อฉากจบทั้ง 30 แบบ
              </div>
            ) : (
              <div className="max-w-2xl mx-auto space-y-2.5">
                {activeFlags.map((flag) => (
                  <div
                    key={flag.key}
                    className={`p-3.5 border flex items-start justify-between gap-3 ${
                      flag.route === 'crow'
                        ? 'bg-rose-950/25 border-rose-800/60'
                        : flag.route === 'hunter'
                        ? 'bg-amber-950/25 border-amber-800/60'
                        : 'bg-slate-900/50 border-slate-700/70'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-stone-100">{flag.label}</div>
                      <p className="text-xs text-stone-400 mt-0.5">{flag.impactHint}</p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 text-[10px] font-mono border ${
                        flag.route === 'crow'
                          ? 'border-rose-600/60 text-rose-300'
                          : flag.route === 'hunter'
                          ? 'border-amber-600/60 text-amber-300'
                          : 'border-sky-600/60 text-sky-300'
                      }`}
                    >
                      {flag.route === 'crow'
                        ? 'เคนเฮิร์สต์'
                        : flag.route === 'hunter'
                        ? 'นักล่า'
                        : 'ชะตากรรม'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[290px_1fr] overflow-y-auto md:overflow-hidden">
          {/* Letter List */}
          <div className="border-b md:border-b-0 md:border-r border-stone-800/90 md:overflow-y-auto bg-[#0b090a] p-2.5 space-y-2">
            {tabLetters.map((letter) => {
              const unlocked = letter.isUnlocked(stats);
              const isRead = readSet.has(letter.id);
              const isSelected = selectedLetter?.id === letter.id;

              return (
                <button
                  key={letter.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => handleSelectLetter(letter)}
                  className={`w-full text-left p-3 border transition-colors ${
                    !unlocked
                      ? 'border-stone-900 bg-stone-950/50 text-stone-600 cursor-not-allowed'
                      : isSelected
                      ? activeTab === 'crow'
                        ? 'border-rose-500/80 bg-rose-950/35 text-rose-100 cursor-pointer'
                        : activeTab === 'church'
                        ? 'border-slate-400/80 bg-slate-900/70 text-slate-100 cursor-pointer'
                        : 'border-amber-500/80 bg-amber-950/35 text-amber-100 cursor-pointer'
                      : 'border-stone-800 bg-stone-950/80 text-stone-300 hover:border-stone-600 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!unlocked ? (
                        <Lock className="w-3.5 h-3.5 shrink-0 text-stone-600" />
                      ) : !isRead ? (
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            activeTab === 'crow'
                              ? 'bg-rose-400'
                              : activeTab === 'church'
                              ? 'bg-slate-300'
                              : 'bg-amber-400'
                          }`}
                        />
                      ) : (
                        <MailOpen className="w-3.5 h-3.5 shrink-0 text-stone-500" />
                      )}
                      <span className="text-xs font-bold truncate">
                        {unlocked ? letter.title : 'จดหมายที่ยังปิดผนึก'}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] mt-1 leading-snug text-stone-500">
                    {unlocked ? letter.subtitle : letter.unlockHint}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Reading Pane */}
          <div className="overflow-y-auto p-6 md:p-8 flex items-start justify-center bg-[radial-gradient(circle_at_top,rgba(38,24,26,0.45),rgba(10,8,9,0.98))]">
            {selectedLetter ? (
              <article
                className={`w-full max-w-xl border p-6 md:p-8 shadow-2xl relative ${
                  selectedLetter.sender === 'crow'
                    ? 'bg-[#191114] border-rose-800/60 text-stone-200'
                    : selectedLetter.sender === 'church'
                    ? 'bg-[#101216] border-slate-700/70 text-stone-200'
                    : 'bg-[#181410] border-amber-800/60 text-stone-200'
                }`}
              >
                {/* Wax Seal Badge */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-800/90">
                  <div>
                    <div
                      className={`text-[11px] font-semibold tracking-wider uppercase ${
                        selectedLetter.sender === 'crow'
                          ? 'text-rose-400'
                          : selectedLetter.sender === 'church'
                          ? 'text-slate-300'
                          : 'text-amber-400'
                      }`}
                    >
                      {selectedLetter.deliveryNote}
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-stone-100 mt-1">
                      {selectedLetter.title}
                    </h3>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {selectedLetter.subtitle}
                    </p>
                  </div>

                  <div
                    className={`w-11 h-11 shrink-0 rounded-full border-2 flex items-center justify-center shadow-lg ${
                      selectedLetter.sender === 'crow'
                        ? 'bg-rose-900 border-rose-400/70 text-rose-100'
                        : selectedLetter.sender === 'church'
                        ? 'bg-slate-800 border-slate-400/70 text-slate-100'
                        : 'bg-amber-900/90 border-amber-400/70 text-amber-100'
                    }`}
                  >
                    {selectedLetter.sender === 'crow' ? (
                      <Feather className="w-5 h-5" />
                    ) : selectedLetter.sender === 'church' ? (
                      <ScrollText className="w-5 h-5" />
                    ) : (
                      <MailOpen className="w-5 h-5" />
                    )}
                  </div>
                </div>

                <p className="mt-6 text-sm md:text-[15px] leading-[1.95] text-stone-200 whitespace-pre-line font-serif">
                  {selectedLetter.body}
                </p>

                {selectedLetter.signature.trim() && (
                  <div
                    className={`mt-8 pt-4 border-t border-stone-800/70 text-right text-sm font-serif italic ${
                      selectedLetter.sender === 'crow'
                        ? 'text-rose-300'
                        : selectedLetter.sender === 'church'
                        ? 'text-slate-300'
                        : 'text-amber-300'
                    }`}
                  >
                    {selectedLetter.signature}
                  </div>
                )}
              </article>
            ) : (
              <div className="my-auto text-center text-stone-500 text-sm">
                ยังไม่มีจดหมายที่ปลดล็อกในกล่องนี้
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
