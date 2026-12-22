import React, { useEffect, useRef, useState } from 'react';
import { Dices, Feather, Lock, Sparkles, X } from 'lucide-react';
import { getRandomYharnamName, validatePlayerName } from '../utils/playerName';
import { audioManager } from './AudioController';

interface PlayerNamingModalProps {
  askedBy: 'hunter' | 'crow';
  onConfirmName: (name: string) => void;
  onCancel?: () => void;
}

export function PlayerNamingModal({
  askedBy,
  onConfirmName,
  onCancel,
}: PlayerNamingModalProps) {
  const [nameInput, setNameInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  const isCrow = askedBy === 'crow';

  const handleRandomName = () => {
    audioManager.playClick();
    const randomName = getRandomYharnamName(nameInput);
    setNameInput(randomName);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validatePlayerName(nameInput);
    if (!check.valid) {
      setErrorMsg(check.error || 'กรุณากรอกชื่อให้ถูกต้อง');
      return;
    }
    audioManager.playSuccessChime();
    onConfirmName(check.cleaned);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && onCancel) {
          audioManager.playClick();
          onCancel();
        }
      }}
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/88 backdrop-blur-md p-3 sm:p-4 font-serif animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-[95vw] max-w-md max-h-[85dvh] rounded-xl border shadow-[0_0_50px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-zinc-100 ${
          isCrow
            ? 'bg-[#101016] border-slate-500/80'
            : 'bg-[#120e11] border-rose-800/80'
        }`}
      >
        {/* Sticky Header */}
        <div
          className={`sticky top-0 z-50 flex items-center justify-between px-4 py-3 border-b backdrop-blur-md shrink-0 ${
            isCrow
              ? 'bg-[#101016]/95 border-slate-700/80'
              : 'bg-[#120e11]/95 border-rose-900/60'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Feather
              className={`w-4 h-4 shrink-0 ${isCrow ? 'text-slate-300' : 'text-rose-400'}`}
            />
            <h2 className="text-sm sm:text-base font-bold truncate">
              {isCrow ? 'จงเอ่ยนามของเจ้าแก่ข้า' : 'เปิดเผยนามที่แท้จริง'}
            </h2>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={() => {
                audioManager.playClick();
                onCancel();
              }}
              aria-label="ปิดหน้าต่าง"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/70 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scrollable Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4"
        >
          <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
            {isCrow
              ? '“โลหิตของเจ้าช่างพิเศษนัก... จงเอ่ยนามของเจ้าแก่ข้าเถิด ข้าอยากจดจำชื่อของผู้ที่เป็นเจ้าของเลือดนี้”'
              : '“ข้าให้เจ้าทำแผลให้มาตั้งหลายครั้ง แต่ยังไม่รู้แม้กระทั่งชื่อของเจ้าเลย... บอกชื่อของเจ้ามาสิ ข้าจะได้เรียกเจ้าได้ถูกต้อง”'}
          </p>

          <div className="space-y-2">
            <label
              htmlFor="player-name-input"
              className="block text-xs font-mono uppercase tracking-wider text-zinc-400"
            >
              นามของหมอ (รองรับภาษาไทยและอังกฤษ · สูงสุด 24 ตัวอักษร)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                ref={inputRef}
                id="player-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                maxLength={24}
                placeholder="เช่น เอลีน่า หรือ Adelaide..."
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-lg bg-zinc-950/90 border border-zinc-700 focus:border-rose-500 text-sm sm:text-base text-zinc-100 placeholder:text-zinc-500 font-serif outline-none transition"
              />
              <button
                type="button"
                onClick={handleRandomName}
                className="min-h-[44px] px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-700/70 text-amber-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
              >
                <Dices className="w-4 h-4 text-amber-400 shrink-0" />
                <span>สุ่มชื่อสไตล์ Yharnam</span>
              </button>
            </div>
            {errorMsg && (
              <p className="text-xs text-rose-400 font-sans pt-0.5">{errorMsg}</p>
            )}
          </div>

          <div className="px-3 py-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800 flex items-start gap-2 text-[11px] sm:text-xs text-zinc-400 font-sans leading-relaxed">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>
              เมื่อยืนยันแล้ว นามนี้จะถูกล็อกไว้ตลอดทั้งรอบนี้ (สามารถเปลี่ยนชื่อใหม่ได้เมื่อเริ่มเล่นรอบใหม่)
              และตัวละครทั้งหมดรวมถึง Great Ones จะจดจำนามของคุณ
            </span>
          </div>

          <button
            type="submit"
            disabled={nameInput.trim().length < 2}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-lg bg-[#881337] hover:bg-rose-700 disabled:bg-zinc-900 disabled:text-zinc-600 border border-rose-500/80 disabled:border-zinc-800 text-sm sm:text-base font-bold text-rose-50 transition flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-lg"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>ยืนยันนามนี้</span>
          </button>
        </form>
      </div>
    </div>
  );
}
