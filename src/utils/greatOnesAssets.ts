export type GreatOneId = 'ebrietas' | 'formless_oedon' | 'moon_presence' | 'amygdala';

export interface GreatOneAssetInfo {
  id: GreatOneId;
  name: string;
  src: string;
  label: string;
  badgeClass: string;
  glowClass: string;
  auraBg: string;
}

export const GREAT_ONE_ASSETS: Record<GreatOneId, GreatOneAssetInfo> = {
  ebrietas: {
    id: 'ebrietas',
    name: 'Ebrietas, Daughter of the Cosmos',
    src: '/assets/aistudio/great_ones/ebrietas.png',
    label: 'ธิดาจักรวาล',
    badgeClass: 'bg-cyan-950/95 text-cyan-200 border-cyan-500/80',
    glowClass: 'border-cyan-400/90 shadow-[0_0_26px_rgba(34,211,238,0.55)]',
    auraBg:
      'bg-[radial-gradient(circle_at_50%_45%,rgba(34,211,238,0.34)_0%,rgba(14,26,56,0.92)_68%,rgba(6,6,9,1)_100%)]',
  },
  formless_oedon: {
    id: 'formless_oedon',
    name: 'Formless Oedon',
    src: '/assets/aistudio/great_ones/formless_oedon.png',
    label: 'สุรเสียงไร้รูป',
    badgeClass: 'bg-fuchsia-950/95 text-fuchsia-200 border-fuchsia-500/80',
    glowClass: 'border-fuchsia-400/90 shadow-[0_0_26px_rgba(217,70,239,0.55)]',
    auraBg:
      'bg-[radial-gradient(circle_at_50%_45%,rgba(217,70,239,0.3)_0%,rgba(45,10,58,0.92)_68%,rgba(6,6,9,1)_100%)]',
  },
  moon_presence: {
    id: 'moon_presence',
    name: 'Moon Presence (Flora)',
    src: '/assets/aistudio/great_ones/moon_presence.png',
    label: 'จันทราสีเลือด',
    badgeClass: 'bg-rose-950/95 text-rose-200 border-rose-500/85',
    glowClass: 'border-rose-500/90 shadow-[0_0_28px_rgba(244,63,94,0.62)]',
    auraBg:
      'bg-[radial-gradient(circle_at_50%_45%,rgba(225,29,72,0.38)_0%,rgba(48,8,20,0.92)_68%,rgba(6,6,9,1)_100%)]',
  },
  amygdala: {
    id: 'amygdala',
    name: 'Amygdala',
    src: '/assets/aistudio/great_ones/amygdala.png',
    label: 'ร้อยเนตรเฝ้ามอง',
    badgeClass: 'bg-violet-950/95 text-violet-200 border-violet-500/85',
    glowClass: 'border-violet-400/90 shadow-[0_0_26px_rgba(167,139,250,0.58)]',
    auraBg:
      'bg-[radial-gradient(circle_at_50%_45%,rgba(139,92,246,0.34)_0%,rgba(26,14,48,0.92)_68%,rgba(6,6,9,1)_100%)]',
  },
};

export function detectGreatOneFromSpeakerOrText(
  speaker: string,
  _text = ''
): GreatOneId | null {
  const s = (speaker || '').trim();
  if (!s) return null;

  // Never show a Great One sprite over Male Hunter, Bloody Crow, or human NPC dialogues
  if (
    /นักล่า|อีกา|Hunter|Crow|Eileen|ไอลีน|Alfred|อัลเฟรด|Valtr|วาลเทอร์|Annalise|แอนนาลีส|Maria|Iosefka|ไอโอเซฟกา|Adeline|Arianna|Adella|ผู้ดูแลโบสถ์|Dweller|ผู้บรรยาย|Amelia/i.test(
      s
    )
  ) {
    return null;
  }

  // Only summon a Great One apparition when that Great One is explicitly the speaker
  if (/Ebrietas|เอไบรเอตัส|ธิดาแห่งจักรวาล/i.test(s)) return 'ebrietas';
  if (/Moon Presence|Flora|ฟลอรา|จันทราสีเลือด/i.test(s)) return 'moon_presence';
  if (/Amygdala|อะมิกดาลา|ผู้เฝ้ามองนับร้อยเนตร/i.test(s)) return 'amygdala';
  if (/Formless Oedon|Oedon|โอเดียน/i.test(s)) return 'formless_oedon';

  return null;
}
