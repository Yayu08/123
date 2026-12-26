import type { EndingBuildupStep } from './types';

export const ending30: EndingBuildupStep[] = [
  {
    speaker: 'ผู้บรรยาย',
    text: 'เสียงประกอบทั้งหมดดับวูบลงพร้อมกัน\nในรอบนี้ ไม่มีเสียงก้าวเท้า ไม่มีเสียงอสูร และไม่มีเสียงลมหายใจของใครอื่นอีกแล้ว',
    eventTag: '✦ บทนำสู่ฉากจบที่ 30 (1/4) · ความเงียบ',
    nextButtonText: 'มองเข้าไปในห้องขัง...',
    location: 'cell',
    sfx: 'heartbeat',
  },
  {
    speaker: 'นักล่าปริศนา',
    text: 'นักล่าหยุดเช็ดใบมีด\nแล้วหันหน้าตรงออกมา\nดวงตาไม่ได้มองหุ่นเชิดของคุณอีกต่อไป',
    eventTag: '✦ บทนำสู่ฉากจบที่ 30 (2/4) · สายตาที่เปลี่ยนทิศ',
    nextButtonText: '...',
    location: 'cell',
    sfx: 'whisper',
    crimson: true,
  },
  {
    speaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
    text: 'เงาปีกอีกามาหยุดข้าง ๆ เขา\nทั้งคู่ยืนนิ่ง\nมองออกมาตรงจุดเดียว',
    eventTag: '✦ บทนำสู่ฉากจบที่ 30 (3/4) · สองสายตา',
    nextButtonText: 'รอยร้าวบาง ๆ ปรากฏบนกระจก...',
    location: 'cell',
    sfx: 'glitch',
    crimson: true,
    flash: true,
  },
  {
    speaker: 'นักล่าปริศนา & อีกาโลหิต',
    text: 'ความเงียบยาวผิดปกติ\nจากนั้นมีเพียงเสียงกระจกแตกแผ่วเบา\nและดวงตานับสิบที่ค่อย ๆ ลืมขึ้นจากความมืด',
    eventTag: '✦ บทนำสู่ฉากจบที่ 30 (4/4) · พบแล้ว',
    nextButtonText: '⚠️ [SIGNAL LOST]',
    location: 'cell',
    sfx: 'glitch',
    crimson: true,
  },
];
