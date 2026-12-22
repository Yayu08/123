import React from 'react';
import { Gift, X } from 'lucide-react';
import { GameStats } from '../types/game';
import { IT_DATA } from '../data/gameData';
import { GIFT_ITEM_KEYS, GiftItemKey } from '../data/giftReactions';
import { PixelItemIcon } from './PixelItemIcon';

interface GiftModalProps {
  recipient: 'hunter' | 'crow';
  inventory: GameStats['inventory'];
  onGiveGift: (itemKey: GiftItemKey) => void;
  onClose: () => void;
}

export function GiftModal({
  recipient,
  inventory,
  onGiveGift,
  onClose,
}: GiftModalProps) {
  const ownedGifts = GIFT_ITEM_KEYS.filter((key) => (inventory[key] || 0) > 0);
  const isCrow = recipient === 'crow';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-lg w-full max-h-[85dvh] bg-[#110d0f] border shadow-2xl rounded-lg flex flex-col overflow-hidden ${
          isCrow ? 'border-rose-700/70' : 'border-amber-700/70'
        }`}
      >
        <div className="sticky top-0 z-50 flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-stone-800 bg-[#110d0f]/95 backdrop-blur-md shrink-0 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Gift className={`w-5 h-5 shrink-0 ${isCrow ? 'text-rose-400' : 'text-amber-400'}`} />
            <div className="min-w-0">
              <h2
                className={`text-sm sm:text-base md:text-lg font-bold truncate ${
                  isCrow ? 'text-rose-200' : 'text-amber-200'
                }`}
              >
                {isCrow ? 'มอบของขวัญให้อีกาโลหิต' : 'มอบของขวัญให้นักล่า'}
              </h2>
              <p className="text-[11px] text-stone-400 truncate">
                เลือกดอกไม้ โอสถ หรือของกำนัลจากคลังเพื่อมอบให้ (ไม่เสีย AP · 0 AP)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างมอบของขวัญ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-400 hover:text-stone-100 cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 space-y-2">
          {ownedGifts.length === 0 ? (
            <div className="py-10 text-center text-sm text-stone-500">
              ยังไม่มีของขวัญในคลัง — ลองปลูกดอกไม้ในสวนหลังโบสถ์หรือสำรวจตรอกมืดเพื่อเก็บของกำนัล
            </div>
          ) : (
            ownedGifts.map((key) => {
              const item = IT_DATA[key];
              const count = inventory[key] || 0;
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 p-3 bg-stone-950/90 border border-stone-800/90 hover:border-stone-600 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 shrink-0 bg-stone-900 border border-stone-800 flex items-center justify-center">
                      <PixelItemIcon itemKey={item.icon} size={32} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs md:text-sm font-bold text-stone-100 truncate">
                        {item.name}{' '}
                        <span
                          className={`font-mono ${
                            isCrow ? 'text-rose-400' : 'text-amber-400'
                          }`}
                        >
                          x{count}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400 leading-snug mt-0.5">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGiveGift(key)}
                    className={`shrink-0 min-h-[44px] px-3.5 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                      isCrow
                        ? 'bg-rose-950/80 hover:bg-rose-900 border-rose-600/80 text-rose-100'
                        : 'bg-amber-950/80 hover:bg-amber-900 border-amber-600/80 text-amber-100'
                    }`}
                  >
                    มอบให้
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
