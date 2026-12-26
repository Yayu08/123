import type { EndingBuildupStep } from './types';

export const ending28: EndingBuildupStep[] = [
  {
    speaker: 'Lady Maria of the Astral Clocktower',
    text: 'ฟันเฟืองยักษ์หลังหน้าปัดกระจกครางแผ่วเบา Lady Maria ก้มมองคมดาบคู่ที่วางข้างเก้าอี้ สีหน้าเรียบเฉยทว่าแววตาล้าเหลือเกิน\n\n"แน่ใจแล้วหรือ... หากหลั่งเลือดทั้งหมดลงไป เจ้าจะเหลือเพียงหินสลักเย็นๆ"',
    eventTag: '✦ บทนำสู่ฉากจบที่ 28 (1/4) · คำถามใต้แสงจันทร์',
    nextButtonText: 'มองคมดาบตรงหน้า',
    location: 'astral_clocktower',
    sfx: 'bell',
  },
  {
    speaker: 'ผู้บรรยาย',
    text: 'คมดาบสีเงินแตะข้อมืออย่างแผ่วเบา โลหิตเรืองแสงสีขาวเงินไหลลงตามร่องหินสู่ใจกลางฟันเฟือง',
    eventTag: '✦ บทนำสู่ฉากจบที่ 28 (2/4) · โลหิตแห่งการไถ่ถอน',
    nextButtonText: 'มองเข็มนาฬิกาค่อยๆ ชะลอลง',
    location: 'astral_clocktower',
    sfx: 'heartbeat',
    choices: [
      {
        text: '"...อย่างน้อย ค่ำคืนนี้ก็จะได้จบเสียที"',
        reactionSpeaker: 'Lady Maria of the Astral Clocktower',
        reactionText:
          'ปลายนิ้วเธอชะงักไปนิดหนึ่งก่อนลดสายตาลง พยักหน้าช้าๆ อย่างเงียบงัน',
        sfx: 'heartbeat',
      },
      {
        text: '"ฝากบอกพวกเขาด้วย... ว่าข้าไม่ได้เสียใจ"',
        reactionSpeaker: 'Lady Maria of the Astral Clocktower',
        reactionText:
          '"...ข้าจะจำคำพูดนั้นไว้" น้ำเสียงแผ่วเบาจนแทบถูกเสียงเฟืองกลืนหาย',
        sfx: 'whisper',
      },
    ],
  },
  {
    speaker: 'ผู้บรรยาย',
    text: 'แสงจันทร์สีขาวแผ่ออกจากหอนาฬิกา ชะล้างหมอกเลือดเหนือหลังคายาร์นัมให้จางลงทีละสาย ปลายนิ้วคุณค่อยๆ แข็งและเย็นเหมือนศิลา',
    eventTag: '✦ บทนำสู่ฉากจบที่ 28 (3/4) · คำสาปที่ดับสูญ',
    nextButtonText: 'ปล่อยลมหายใจครั้งสุดท้าย',
    location: 'astral_clocktower',
    sfx: 'whisper',
    flash: true,
    choices: [
      {
        text: 'เงยหน้ามองแสงแรกผ่านกระจกนาฬิกา',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'แสงสีซีดตกกระทบบนใบหน้า อบอุ่นพอให้ลืมความเหน็บหนาวที่ค่อยๆ จับขั้วหัวใจ',
        sfx: 'bell',
      },
      {
        text: 'หลับตาลง ฟังเสียงฟันเฟืองหยุดนิ่ง',
        reactionSpeaker: 'ผู้บรรยาย',
        reactionText:
          'เสียงเข็มวินาทีเงียบหายไป พร้อมกับความเจ็บปวดทั้งหมดในเมืองนี้',
        sfx: 'whisper',
      },
    ],
  },
  {
    speaker: 'Lady Maria of the Astral Clocktower',
    text: '"หลับเถิด... หมอน้อย ขอบใจเจ้ามาก"',
    eventTag: '✦ บทนำสู่ฉากจบที่ 28 (4/4) · รูปปั้นใต้หน้าปัดดารา',
    nextButtonText: 'เข้าสู่ฉากจบที่ 28: มรณสักขีแห่งหอนาฬิกา',
    location: 'astral_clocktower',
    sfx: 'bell',
  },
];
