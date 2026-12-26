import { CompanionId, CrowPose, GameStats, HunterPose } from '../types/game';
import { LocationType } from '../components/LocationBackground';

export interface SecretEventChoice {
  text: string;
  flagKey: string;
  statChanges: {
    intimacy?: number;
    guardedness?: number;
    familiarity?: number;
    sanity?: number;
    obsession?: number;
    toxic?: number;
    churchSuspicion?: number;
    crowAffinity?: number;
    crowGuardedness?: number;
  };
  responseSpeaker: string;
  responseText: string;
  feedbackType: 'affection' | 'obsession';
}

export interface SecretMilestoneEvent {
  id: string;
  companion: CompanionId;
  threshold: 30 | 50 | 75 | 90;
  title: string;
  tag: string;
  location: LocationType;
  hunterPose?: HunterPose;
  crowPose?: CrowPose;
  unlockCG?: string;
  speaker: string;
  narrative: string;
  quote: string;
  choices: SecretEventChoice[];
}

export const SECRET_MILESTONE_EVENTS: SecretMilestoneEvent[] = [
  // --- Male Hunter Auto-Unlock Secret Events (30, 50, 75, 90) ---
  {
    id: 'hunter_30',
    companion: 'hunter',
    threshold: 30,
    title: 'แบ่งปันความอบอุ่นข้างคบเพลิง',
    tag: '🌙 อีเวนต์ลับ (ความผูกพัน 30): ความเงียบข้างคบเพลิง',
    location: 'cell',
    hunterPose: 'soft',
    unlockCG: 'soft',
    speaker: 'นักล่าปริศนา',
    narrative:
      'เมื่อค่ำคืนโรยตัวลง ห้องขังเย็นเฉียบกว่าปกติ นักล่าเลื่อนคบเพลิงเข้ามาใกล้ซี่กรงก่อนจะนั่งพิงลูกกรงเหล็กด้านนอกเงียบๆ ไออุ่นบางเบาแผ่ข้ามช่องว่างระหว่างคนสองคนที่ยังเต็มไปด้วยความลับ',
    quote:
      '"...หากวันหนึ่งประตูเหล็กบานนี้ถูกเปิดออก เจ้าอยากวิ่งหนีออกไปให้พ้นยาร์แธม หรือยังจะยอมนั่งฟังเสียงคบเพลิงเงียบๆ ตรงนี้อยู่ไหม?"',
    choices: [
      {
        text: 'สัญญาว่าเมื่อถึงเวลา เราจะฝ่าวงล้อมออกสู่รุ่งอรุณด้วยกัน',
        flagKey: 'promised_dawn_escape',
        statChanges: { intimacy: 5, familiarity: 5, guardedness: -5, sanity: 4 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'ดวงตาสีฟ้าใต้ปีกหมวกอ่อนลงอย่างเห็นได้ชัด "...จำคำพูดนั้นไว้ให้ดีก็แล้วกัน ข้าจะเตรียมทางลับไว้ให้เจ้าเอง"',
        feedbackType: 'affection',
      },
      {
        text: 'ตอบแผ่วเบาว่า ตราบใดที่มีเขาอยู่ ข้างหลังซี่กรงนี้ก็ไม่ได้น่ากลัวเลย',
        flagKey: 'sworn_stay_with_hunter',
        statChanges: { intimacy: 6, guardedness: -4, obsession: 4 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'มือในถุงมือหนังกำซี่กรงแน่นขึ้น "เจ้าพูดเรื่องอันตรายออกมาง่ายๆ อีกแล้วนะ... ข้าอาจยึดคำสัญญานั้นไว้จริงๆ ก็ได้"',
        feedbackType: 'affection',
      },
    ],
  },
  {
    id: 'hunter_50',
    companion: 'hunter',
    threshold: 50,
    title: 'ค่ำคืนใต้แสงบุปผาดารา',
    tag: '🌙 อีเวนต์ลับ (ความผูกพัน 50): แผลเก่าและผ้าพันแผลสะอาด',
    location: 'garden',
    hunterPose: 'soft',
    unlockCG: 'soft',
    speaker: 'นักล่าปริศนา',
    narrative:
      'หลังเวรยามศาสนจักรลับสายตาไป นักล่าลอบพาคุณออกมายืนรับลมค่ำในสวนหลังโบสถ์ กลิ่นคาวเลือดอสูรบนเสื้อคลุมตัดกับกลิ่นดอกไม้สด เขาถอดเสื้อคลุมนอกออกเผยรอยแผลยาวซ้อนทับกันนับไม่ถ้วน—ร่องรอยจากการตายแล้วฟื้นในความฝันของนักล่าซ้ำแล้วซ้ำเล่า—แล้วยื่นผ้าพันแผลสะอาดให้คุณด้วยมือที่ยังสั่นเทาเล็กน้อย',
    quote:
      '"อย่าทำหน้าตกใจ... คนที่ติดอยู่ในฝันร้ายและล่าซ้ำคืนแล้วคืนเล่าก็ต้องมีแผลเป็นธรรมดา แต่ไม่รู้ทำไม คืนนี้เสียงกระซิบของอสูรในหัวมันดังจนมือข้าสั่น อยากให้มือของเจ้าช่วยพันมันไว้ให้ข้าที"',
    choices: [
      {
        text: 'บรรจงพันแผลให้อย่างนุ่มนวลและผูกปมเป็นเอกลักษณ์เฉพาะตัว',
        flagKey: 'hunter_bandaged_secret',
        statChanges: { intimacy: 6, guardedness: -6, familiarity: 5, sanity: 5 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'เขาหลับตาลงรับสัมผัสเบาๆ บนไหล่ อาการสั่นเทาในมือสงบลงทันตา "...ปมผ้าแบบนี้ คงมีแต่เจ้าที่ผูกให้ข้า กลิ่นดอกไม้จากตัวเจ้ากลบกลิ่นคาวเลือดอสูรหมดแล้ว"',
        feedbackType: 'affection',
      },
      {
        text: 'พันแผลให้เสร็จแต่เตือนเขาว่า อย่าใช้ความรู้สึกมาผูกมัดกันเกินไป',
        flagKey: 'refused_chains',
        statChanges: { familiarity: 4, guardedness: 3, sanity: 8 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'เขานิ่งเงียบไปชั่วอึดใจ ก่อนจะพยักหน้าช้าๆ "...เข้าใจแล้ว ข้าจะไม่ล้ำเส้นเจ้า"',
        feedbackType: 'affection',
      },
    ],
  },
  {
    id: 'hunter_75',
    companion: 'hunter',
    threshold: 75,
    title: 'คำกระซิบในเงาจันทร์สีเลือด',
    tag: '🌙 อีเวนต์ลับ (ความผูกพัน 75): แรงปรารถนาที่ไม่อาจปิดบัง',
    location: 'cell',
    hunterPose: 'yandere',
    unlockCG: 'yandere',
    speaker: 'นักล่าปริศนา',
    narrative:
      'ยามรัตติกาลเงียบสงัดจนได้ยินเสียงชีพจรของคุณเอง นักล่าเปิดกลอนลูกกรงก้าวเข้ามาด้านในด้วยลมหายใจหอบต่ำ นัยน์ตาสีแดงก่ำเรืองแสงแผ่วเบาในเงามืดขณะที่มือหยาบกร้านซึ่งสั่นสะท้านจากการข่มเชื้ออสูรเอื้อมมาประคองใบหน้าคุณอย่างหวงแหน',
    quote:
      '"ทั้งเมืองกำลังจมอยู่ในฝันร้ายและเชื้ออสูร... ข้าจำไม่ได้ด้วยซ้ำว่าตัวเองล่าและตายฟื้นมากี่คืนแล้ว มีเพียงเจ้า—หลักยึดเหนี่ยวเดียวและโลหิตต้านความคลั่งของเจ้า—ที่ยังไม่ยอมให้ข้ากลายเป็นสัตว์ร้าย บอกข้าสิ ว่าเจ้าจะยอมอยู่ในที่ปลอดภัยข้างข้าตลอดไปหรือไม่?"',
    choices: [
      {
        text: 'ซบลงกับอกเขาและกระซิบว่า ข้ายอมอยู่ในกรงของเจ้า',
        flagKey: 'accepted_golden_cage',
        statChanges: { intimacy: 6, obsession: 10, toxic: 5, guardedness: -5 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'อ้อมแขนของเขารัดแน่นขึ้นอย่างไม่อาจคลาย "...ดีมาก ต่อจากนี้ ไม่มีใครหน้าไหนกล้าพรากเจ้าไปจากข้าได้อีก"',
        feedbackType: 'obsession',
      },
      {
        text: 'ประคองใบหน้าเขาเบาๆ แล้วขอให้เขารักษาสติเพื่อตัวเจ้าเอง',
        flagKey: 'guarded_own_soul',
        statChanges: { intimacy: 6, sanity: 10, guardedness: -4, obsession: -4 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'แสงสีแดงในดวงตาของเขาค่อยๆ อ่อนแสงลง "...ขอโทษ ข้าเกือบปล่อยให้ความกลัวสูญเสียเจ้าครอบงำอีกแล้ว"',
        feedbackType: 'affection',
      },
    ],
  },
  {
    id: 'hunter_90',
    companion: 'hunter',
    threshold: 90,
    title: 'คำสาบานชั่วนิรันดร์ใต้แสงบุปผาดารา',
    tag: '👑 อีเวนต์ลับ (ความผูกพัน 90): จุดสูงสุดของหัวใจนักล่า',
    location: 'cathedral_hall',
    hunterPose: 'soft',
    unlockCG: 'soft',
    speaker: 'นักล่าปริศนา',
    narrative:
      'แสงจันทร์สาดทะลุกระจกสีของโถงมหาวิหารร้างลงบนเงาร่างของเราสองคน นักล่าวางซอว์คลีฟเวอร์ลงบนพื้นหินอย่างสงบ ก่อนจะกุมมือคุณทั้งสองข้างขึ้นมาแนบหน้าผาก',
    quote:
      '"คืนนี้ใกล้รุ่งหรือใกล้ดับสูญ ข้าก็ยังเป็นของเจ้าเพียงผู้เดียว... เลือกเถิด ว่าจะก้าวสู่แสงอรุณที่แท้จริง หรือหลอมรวมอยู่ในฝันร้ายนิรันดร์นี้กับข้า"',
    choices: [
      {
        text: 'จับมือเขาสาบานถึงรุ่งอรุณและสวนบุปผาดาราในวันข้างหน้า',
        flagKey: 'sworn_eternal_dawn',
        statChanges: { intimacy: 6, guardedness: -6, sanity: 12 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          '"คำสาบานนี้จะอยู่เหนือคำสาปทั้งปวงของยาร์แธม... ข้ารักเจ้า"',
        feedbackType: 'affection',
      },
      {
        text: 'กระซิบว่า ต่อให้โลกนี้เป็นเพียงความฝัน ข้าก็ขอติดอยู่ในนั้นกับเขา',
        flagKey: 'accepted_hunter_nightmare',
        statChanges: { intimacy: 5, obsession: 8, sanity: -6 },
        responseSpeaker: 'นักล่าปริศนา',
        responseText:
          'รอยยิ้มบางเบาและนัยน์ตาสีเลือดเปล่งประกาย "...เช่นนั้นก็จงอย่าตื่นขึ้นมาเลยนะ"',
        feedbackType: 'obsession',
      },
    ],
  },

  // --- Bloody Crow Auto-Unlock Secret Events (30, 50, 75, 90) ---
  {
    id: 'crow_30',
    companion: 'crow',
    threshold: 30,
    title: 'จิบชาดอกลูเมนเหนือระเบียงหิมะ',
    tag: '🦅 อีเวนต์ลับ (ความลุ่มหลงโลหิต 30): ราตรีบนระเบียงสูง',
    location: 'cainhurst',
    crowPose: 'arrogant',
    unlockCG: 'crow_balcony',
    speaker: 'อีกาโลหิต',
    narrative:
      'เสียงระฆังเงินแผ่วเบาลอยมากับสายลมพลบค่ำ บนระเบียงหินสูงมีถ้วยเงินสองใบวางรอคุณอยู่ก่อนแล้ว อีกาโลหิตแห่งเคนเฮิร์สต์ยืนหันหลังให้แสงจันทร์พร้อมเงาเสื้อคลุมขนอีกาที่พลิ้วไหว',
    quote:
      '"ข้าไม่ได้เตรียมไว้ให้ใครง่ายๆ หรอกนะ หมอน้อย... ดื่มสิ แล้วบอกข้ามา ว่ากลิ่นหิมะของเคนเฮิร์สต์กับสนิมเหล็กในห้องขัง สิ่งใดทำให้หัวใจเจ้าเต้นแรงกว่ากัน"',
    choices: [
      {
        text: 'รับถ้วยเงินมาจิบอย่างสง่างามและชื่นชมความงามของเคนเฮิร์สต์',
        flagKey: 'accepted_cainhurst_blood_seal',
        statChanges: { crowAffinity: 4, crowGuardedness: -3, sanity: 4 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          'เสียงหัวเราะต่ำดังขึ้นใต้หน้ากากเหล็ก "...ไม่เลวเลย กลิ่นโลหิตของเจ้าเข้ากันได้ดีกับจอกเงินของตระกูลข้า"',
        feedbackType: 'affection',
      },
      {
        text: 'รับไว้ตามมารยาท แต่เลือกไม่เอ่ยถึงชายที่รออยู่ใต้ห้องขัง',
        flagKey: 'hid_hunter_bond',
        statChanges: { crowAffinity: 2, crowGuardedness: -2 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          '"หึ ช่างระวังคำพูดเสียจริง... แต่ไม่เป็นไร ข้าชอบความลึกลับเล็กๆ น้อยๆ แบบนั้นเหมือนกัน"',
        feedbackType: 'affection',
      },
    ],
  },
  {
    id: 'crow_50',
    companion: 'crow',
    threshold: 50,
    title: 'เสียงระฆังเงินกลางลมพายุหิมะ',
    tag: '🦅 อีเวนต์ลับ (ความลุ่มหลงโลหิต 50): ระยะห่างเพียงหนึ่งฝ่ามือ',
    location: 'cainhurst',
    crowPose: 'chikage',
    unlockCG: 'crow_balcony',
    speaker: 'อีกาโลหิต',
    narrative:
      'เกล็ดหิมะปลิวว่อนยามรัตติกาล อีกาโลหิตปักดาบชิคาเงะลงกับขอบระเบียงหินแล้วก้าวเข้ามาใกล้จนลมหายใจเย็นเยียบแทบแตะหน้าผากของคุณ ลวดลายบนหน้ากากเหล็กสะท้อนแสงจันทร์สีเงิน',
    quote:
      '"ผู้คนในยาร์แธมต่างหวาดกลัวหน้ากากเหล็กใบนี้... แล้วเจ้าเล่า? มองใกล้ขนาดนี้แล้ว ยังกล้าสบตากับความเย็นชาของข้าหรือไม่"',
    choices: [
      {
        text: 'ค่อยๆ ยกมือแตะข้างหน้ากากเหล็กของเขาอย่างไม่เกรงกลัว',
        flagKey: 'touched_crow_mask',
        statChanges: { crowAffinity: 5, crowGuardedness: -4 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          'ร่างกายสูงสง่าชะงักนิ่งไปชั่วขณะ ก่อนที่เขาจะก้มศีรษะรับสัมผัสเบาๆ "...มือของเจ้าอุ่นเกินไปสำหรับหิมะเคนเฮิร์สต์จริงๆ"',
        feedbackType: 'affection',
      },
      {
        text: 'เอ่ยท้าทายว่าภายใต้หน้ากากนั้นเขาก็แค่คนเหงาคนหนึ่ง',
        flagKey: 'defied_vileblood_pride',
        statChanges: { crowAffinity: 2, crowGuardedness: -2, obsession: 5 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          '"ช่างปากกล้านัก... หากเป็นคนอื่น ข้าคงตัดลิ้นด้วยชิคาเงะไปแล้ว แต่สำหรับเจ้า ข้าจะขอเก็บไว้คิดบัญชีทีหลัง"',
        feedbackType: 'obsession',
      },
    ],
  },
  {
    id: 'crow_75',
    companion: 'crow',
    threshold: 75,
    title: 'เงาสะท้อนใต้หน้ากากเหล็กเคนเฮิร์สต์',
    tag: '👑 อีเวนต์ลับ (ความลุ่มหลงโลหิต 75): คำสารภาพกลางปราสาทหิมะ',
    location: 'cainhurst_castle',
    crowPose: 'unmasked',
    unlockCG: 'crow_unmasked',
    speaker: 'อีกาโลหิต',
    narrative:
      'ท่ามกลางหิมะสีแดงที่โปรยปรายเหนือหอคอยเคนเฮิร์สต์ อีกาโลหิตชูดาบชิคาเงะเปื้อนเลือดขึ้นตั้งตรง มือเกราะเงินข้างซ้ายประทับบนอกขวาในท่วงท่าคำสาบานแห่งอัศวินโลหิตสูงสุด',
    quote:
      '"ข้าเคยคิดว่าคมดาบคือสิ่งเดียวที่มีความหมาย... จนกระทั่งเจ้าทำให้ข้ารู้จักคำว่าภักดี บอกข้ามาเถิด ว่าเจ้าต้องการบัลลังก์ หรือความเมตตาสุดท้ายจากคมดาบนี้"',
    choices: [
      {
        text: 'ยอมรับคำสาบานและเอ่ยว่า ข้าพร้อมยืนเคียงข้างราชบัลลังก์หิมะ',
        flagKey: 'sworn_vileblood_consort',
        statChanges: { crowAffinity: 5, crowGuardedness: -4, sanity: 4 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          '"...เช่นนั้นตั้งแต่วินาทีนี้ คมดาบชิคาเงะจะฟาดฟันเพื่อปกป้องเพียงเจ้าแต่ผู้เดียว"',
        feedbackType: 'affection',
      },
      {
        text: 'กระซิบถามว่า หากโลกนี้ล่มสลาย เขาจะปลิดชีพข้าอย่างอ่อนโยนหรือไม่',
        flagKey: 'asked_mercy_of_chikage',
        statChanges: { crowAffinity: 4, crowGuardedness: -3, obsession: 5, sanity: -4 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          '"คำขออันโศกเศร้าเช่นนั้น... หากถึงวันนั้นจริง ข้าจะกอดวิญญาณของเจ้าไว้ในคมดาบนี้ชั่วนิรันดร์"',
        feedbackType: 'obsession',
      },
    ],
  },
  {
    id: 'crow_90',
    companion: 'crow',
    threshold: 90,
    title: 'บัลลังก์หิมะสีชาดนิรันดร์',
    tag: '👑 อีเวนต์ลับ (ความลุ่มหลงโลหิต 90): พันธสัญญาสุดท้ายแห่งอีกา',
    location: 'cainhurst_castle',
    crowPose: 'unmasked',
    unlockCG: 'crow_unmasked',
    speaker: 'อีกาโลหิต',
    narrative:
      'กองเพลิงและพายุหิมะกำลังก่อตัวเหนือยอดเขาเคนเฮิร์สต์ อีกาโลหิตกุมมือคุณไว้ท่ามกลางแสงจันทร์สีเลือด รัศมีแห่งขุนนางไวล์บลัดแผ่ซ่านรอบร่างของเขาอย่างทรงอำนาจ',
    quote:
      '"ชะตากรรมกำลังเรียกหาเราแล้ว หมอน้อย... เจ้าจะร่วมทำพิธีสาบานต่อพระนางแอนนาลีสเพื่อล้างแค้นศาสนจักร หรือจะให้ข้าอุ้มเจ้าหนีฝ่ากองเพลิงไปให้พ้นแผนที่โลกนี้?"',
    choices: [
      {
        text: 'เลือกทำพิธีสาบานโลหิตต่อหน้าบัลลังก์พระนางแอนนาลีส',
        flagKey: 'sworn_annalise_ritual',
        statChanges: { crowAffinity: 5, crowGuardedness: -4 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          '"งดงามยิ่ง... จอกทองคำจะบันทึกชื่อของเราสองคนไว้เหนือซากเถ้าของมหาวิหาร"',
        feedbackType: 'affection',
      },
      {
        text: 'จับมือเขาไว้แน่นและขอให้หนีไปด้วยกันท่ามกลางพายุหิมะ',
        flagKey: 'begged_crow_escape',
        statChanges: { crowAffinity: 4, crowGuardedness: -4, sanity: 6 },
        responseSpeaker: 'อีกาโลหิต',
        responseText:
          '"เพื่อเจ้าแล้ว ข้ายอมหันหลังให้แม้กระทั่งเกียรติยศของเคนเฮิร์สต์... เกาะข้าไว้ให้แน่น"',
        feedbackType: 'affection',
      },
    ],
  },
];

export function findPendingSecretEvent(stats: GameStats): SecretMilestoneEvent | null {
  if (stats.timePhase !== 'พลบค่ำ' && stats.timePhase !== 'รัตติกาล') {
    return null;
  }
  const done = new Set(stats.triggeredSecretEvents || []);

  // Check highest unlocked pending event for Hunter first if intimacy >= crowAffinity, else Crow
  const hunterEligible = SECRET_MILESTONE_EVENTS.filter(
    (ev) => ev.companion === 'hunter' && stats.intimacy >= ev.threshold && !done.has(ev.id)
  );
  const crowEligible = SECRET_MILESTONE_EVENTS.filter(
    (ev) => ev.companion === 'crow' && stats.crowAffinity >= ev.threshold && !done.has(ev.id)
  );

  if (hunterEligible.length === 0 && crowEligible.length === 0) return null;
  if (hunterEligible.length > 0 && crowEligible.length === 0) return hunterEligible[0];
  if (crowEligible.length > 0 && hunterEligible.length === 0) return crowEligible[0];

  return stats.crowAffinity > stats.intimacy ? crowEligible[0] : hunterEligible[0];
}
