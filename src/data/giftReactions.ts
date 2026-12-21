import { CrowPose, GameStats, HunterPose } from '../types/game';

export type GiftItemKey =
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
  | 'subterraneanFruit'
  | 'bloodElixir'
  | 'bread'
  | 'herb'
  | 'locket';

export const GIFT_ITEM_KEYS: GiftItemKey[] = [
  'whetstone',
  'doctorBloodVial',
  'lumenBandage',
  'warmHerbTea',
  'royalBloodElixir',
  'cainhurstCrest',
  'moonPerfume',
  'lumen',
  'bloodRose',
  'moonFlower',
  'subterraneanFruit',
  'bloodElixir',
  'bread',
  'herb',
  'locket',
];

export interface GiftReactionResult {
  speaker: string;
  text: string;
  quote: string;
  effect: {
    intimacy?: number;
    guardedness?: number;
    familiarity?: number;
    sanity?: number;
    obsession?: number;
    toxic?: number;
    crowAffinity?: number;
    crowGuardedness?: number;
    crowIntimacy?: number;
    crowObsession?: number;
    crowCurse?: number;
  };
  hunterPose?: HunterPose;
  crowPose?: CrowPose;
  feedbackType: 'affection' | 'obsession';
}

export function getGiftReaction(
  recipient: 'hunter' | 'crow',
  itemKey: GiftItemKey,
  stats: GameStats
): GiftReactionResult {
  const highHunterBond = stats.intimacy >= 50;
  const highCrowBond = stats.crowAffinity >= 45;

  if (recipient === 'hunter') {
    switch (itemKey) {
      case 'whetstone':
        return {
          speaker: 'นักล่า',
          text: 'ดวงตาใต้ปีกหมวกของนักล่าเป็นประกายวาบเมื่อเห็นหินลับอาวุธหยาบในมือคุณ เขาหยิบ Saw Cleaver ลงมารูดใบเลื่อยกับหินช้าๆ อย่างถูกใจมากแต่พยายามเก๊กสีหน้านิ่งไว้',
          quote:
            '"...หึ ไม่คิดเลยว่าเจ้าจะดูออกว่าคมเลื่อยข้าเริ่มทื่อ ข้าไม่ได้ดีใจหรอกนะ แค่... ต่อไปนี้จะได้ฟันพวกอสูรให้จบเร็วขึ้นเท่านั้นเอง ขอบใจ"',
          effect: { intimacy: 8, guardedness: -6, familiarity: 6 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'doctorBloodVial':
        return {
          speaker: 'นักล่า',
          text: 'ทันทีที่รับขวดเลือดหมอปรุงพิเศษไป ไอความคลุ้มคลั่งใต้ผิวหนังของเขาก็สงบลงอย่างเห็นได้ชัด นักล่ากุมขวดยาแนบอกด้วยมือที่สั่นไหวเล็กน้อย',
          quote: highHunterBond
            ? '"เลือดยาของเจ้าดับไฟนรกในหัวข้าได้จริงๆ... เจ้าเป็นคนเดียวที่ดึงข้ากลับมาจากปากเหวอสูรได้เสมอเลยนะ"'
            : '"...กลิ่นสะอาดเกินกว่าจะเชื่อว่าอยู่ในยาร์แธม ข้าจะเก็บไว้ใช้ยามจวนตัว ขอบใจมากนะเจ้าหมอ"',
          effect: { intimacy: 10, guardedness: -7, sanity: 10, obsession: -6, toxic: -6 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'lumenBandage':
        return {
          speaker: 'นักล่า',
          text: 'เขาก้มมองผ้าพันแผลชุบสมุนไพรลูเมนสีฟ้าอ่อนในมือคุณ ก่อนจะค่อยๆ ดึงแขนเสื้อขึ้นแล้วยื่นแผลเก่าให้คุณพันอย่างว่าง่ายผิดปกติ',
          quote:
            '"กลิ่นหอมน่ารำคาญชะมัด... แต่ก็ทำให้แผลหายแสบร้อนได้เร็วดี ถ้าเจ้าอยากพันให้ก็รีบพันซะ ก่อนข้าจะเปลี่ยนใจ"',
          effect: { intimacy: 8, guardedness: -6, familiarity: 5, sanity: 6 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'warmHerbTea':
        return {
          speaker: 'นักล่า',
          text: 'ไอควันอุ่นๆ จากถ้วยชาสมุนไพรลอยผ่านผ้าปิดหน้าสีดำ เขารับถ้วยดินเผาไปจิบช้าๆ ท่ามกลางความเงียบงัน ใบหน้าที่ขมวดอยู่คลายลงทันตา',
          quote:
            '"...อุ่นดี ข้าเกือบลืมไปแล้วว่ารสชาติของของอุ่นๆ เป็นยังไง อย่ามัวแต่นั่งจ้องสิ รีบไปหาอะไรห่มตัวด้วย"',
          effect: { intimacy: 6, guardedness: -5, sanity: 10, familiarity: 4 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'royalBloodElixir':
        return {
          speaker: 'นักล่า',
          text: 'นักล่าหรี่ตามองขวดยาโลหิตสูตรราชวงศ์ด้วยแววตาไม่สบอารมณ์นัก ก่อนจะรับไว้เงียบๆ อย่างระแวง',
          quote:
            '"กลิ่นเหมือนพวกเคนเฮิร์สต์... เจ้าไปเอามาจากไหน? ช่างเถอะ ข้าจะเก็บมันไว้ไม่ให้ตกไปอยู่ในมือคนอื่นก็แล้วกัน"',
          effect: { intimacy: 3, guardedness: 2, obsession: 5 },
          hunterPose: 'conflict',
          feedbackType: 'obsession',
        };
      case 'cainhurstCrest':
        return {
          speaker: 'นักล่า',
          text: 'มือในถุงมือหนังกำตราสัญลักษณ์เงินเคนเฮิร์สต์แน่นจนข้อนิ้วซีดขาว สีหน้าของเขาเคร่งขรึมขึ้นทันที',
          quote:
            '"...ตราของพวกขุนนางเลือดเย็น เจ้าไม่ควรพกของอัปมงคลแบบนี้ติดตัวไว้เลย ถ้าศาสนจักรเห็นเข้าเจ้าจะเดือดร้อนแน่"',
          effect: { intimacy: -2, guardedness: 4, obsession: 5 },
          hunterPose: 'conflict',
          feedbackType: 'obsession',
        };
      case 'moonPerfume':
        return {
          speaker: 'นักล่า',
          text: 'เขารับขวดน้ำหอมดอกไม้จันทราไปดมเบาๆ ก่อนจะรีบเบือนหน้าหนีเพราะใบหูเริ่มแดงขึ้นเล็กน้อย',
          quote:
            '"เอาของหรูหราแบบนี้มาให้ข้าทำไมกัน... เฮอะ กลิ่นเย็นๆ ดี แต่ข้าไม่ชินหรอกนะ วางไว้ข้างเตียงนั่นแหละ"',
          effect: { intimacy: 5, guardedness: -3, sanity: 6 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'lumen':
        return {
          speaker: 'นักล่า',
          text: 'เขารับดอกบุปผาดาราสีขาวเรืองแสงจากมือคุณอย่างแผ่วเบาราวกับกลัวกลีบมันจะช้ำ ก่อนจะซ่อนมันไว้ในอกเสื้อโค้ทสีดำใกล้หัวใจอย่างระมัดระวัง',
          quote: highHunterBond
            ? '"ดอกไม้นี่สว่างพอจะไล่เงาในฝันร้ายข้าได้เลย... ข้าจะเก็บมันไว้จนกว่าเราจะพ้นคืนนี้ไปด้วยกัน"'
            : '"ของบอบบางแบบนี้เอามาให้มือเปื้อนเลือดอย่างข้าทำไม... เฮอะ แต่ก็ขอบใจ ข้าจะไม่ทำให้มันเหี่ยว"',
          effect: { intimacy: 6, guardedness: -5, sanity: 6 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'bloodRose':
        return {
          speaker: 'นักล่า',
          text: 'ดวงตาใต้ปีกหมวกของเขาเบิกขึ้นเล็กน้อยเมื่อเห็นกุหลาบโลหิตสีแดงฉาน เขาแตะกลีบดอกช้าๆ กลิ่นหอมขมปนไอเหล็กทำให้ลมหายใจที่ตึงเครียดผ่อนคลายลง',
          quote: highHunterBond
            ? '"แดงสดเหมือนค่ำคืนที่เราได้พบกัน... เจ้าตั้งใจปลูกมันเพื่อข้าจริงๆ หรือ?"'
            : '"กลิ่นเหมือนเลือด... แต่กลับไม่ได้ทำให้ข้ารู้สึกอยากคลุ้มคลั่ง แปลกดี ขอบใจเจ้า"',
          effect: { intimacy: 7, guardedness: -4, familiarity: 4 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'moonFlower':
        return {
          speaker: 'นักล่า',
          text: 'แสงเงินอ่อนๆ จากดอกไม้จันทราสะท้อนในดวงตาสีฟ้าเยียบเย็นของเขา เงาอสูรร้ายที่ซ่อนอยู่ใต้ผิวหนังดูสงบลงอย่างน่าอัศจรรย์',
          quote: '"ความเงียบสงบแบบนี้... ข้าไม่ได้สัมผัสมันมานานจนจำไม่ได้แล้ว อย่าเดินหนีไปไหนไกลเลยนะ"',
          effect: { intimacy: 9, guardedness: -7, sanity: 12 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'subterraneanFruit':
        return {
          speaker: 'นักล่า',
          text: 'เขามองผลไม้ใต้ดินสีชาดอย่างไม่ไว้ใจอยู่ครู่หนึ่ง ก่อนจะลองกัดมันช้าๆ ผ่านการเปิดผ้าปิดหน้าลงเล็กน้อย คิ้วที่ขมวดอยู่คลายลงทันตา',
          quote: '"รสหวานขม... ดีกว่าเสบียงแข็งกระด้างของศาสนจักรเป็นไหนๆ เก็บไว้กินเองบ้างสิ อย่าเอาแต่ให้ข้า"',
          effect: { intimacy: 5, guardedness: -4, familiarity: 5, sanity: 5 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'bloodElixir':
        return {
          speaker: 'นักล่า',
          text: 'นักล่าจ้องขวดยาโลหิตปรุงพิเศษในมือคุณด้วยสายตาระแวดระวัง ก่อนจะรับไปตรวจสอบกลิ่นและวางแนบอกอย่างเคารพในความพยายามของคุณ',
          quote: stats.yandereActive
            ? '"เจ้าปรุงยาเลือดนี่มาให้ข้า... หรืออยากให้ข้ามีแรงเฝ้ามองเจ้าไปตลอดทั้งคืนกันแน่?"'
            : '"ยาชั้นดีเกินกว่าจะทิ้งไว้ในห้องขัง ข้าจะเก็บไว้ใช้ตอนต้องปกป้องเจ้าก็แล้วกัน"',
          effect: stats.yandereActive
            ? { intimacy: 4, obsession: 5, sanity: 4 }
            : { intimacy: 5, guardedness: -3, sanity: 6 },
          hunterPose: stats.yandereActive ? 'yandere' : 'conflict',
          feedbackType: stats.yandereActive ? 'obsession' : 'affection',
        };
      case 'bread':
        return {
          speaker: 'นักล่า',
          text: 'เขารับก้อนขนมปังแข็งเก่าไปแล้วเคาะมันกับซี่กรงเบาๆ เสียงดังป๊อก ก่อนจะถอนหายใจยาวแต่ก็ยังแอบเก็บใส่กระเป๋าเสื้อไว้อย่างปากแข็ง',
          quote:
            '"...แข็งยังกับก้อนหินในยาร์แธมเลยนะ เจ้ากะจะเอาไว้ขว้างหัวอสูรหรือให้ข้ากินกันแน่? ...เฮอะ แต่ถ้าเหลือทิ้งมันก็เสียดาย ข้าจะรับไว้ก็แล้วกัน"',
          effect: { guardedness: -1, familiarity: 3, intimacy: 1 },
          hunterPose: 'conflict',
          feedbackType: 'affection',
        };
      case 'herb':
        return {
          speaker: 'นักล่า',
          text: 'เมื่อเห็นคุณยื่นสมุนไพรห้ามเลือดมาให้ นักล่าถอนหายใจเบาๆ แล้วค่อยๆ ยื่นแขนที่มีรอยแผลสดลอดลูกกรงออกมาอย่างยอมจำนน',
          quote: '"เจ้าไม่เคยเหนื่อยที่จะดูแลคนอย่างข้าบ้างเลยหรือ... ก็ได้ แผลนี้ยกให้เจ้าจัดการก็แล้วกัน"',
          effect: { intimacy: 5, guardedness: -4, familiarity: 4 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
      case 'locket':
        return {
          speaker: 'นักล่า',
          text: 'เสียงกล่องดนตรีแผ่วเบาดังขึ้นในความมืด ร่างของนักล่าชะงักนิ่งไปชั่วอึดใจ มือในถุงมือหนังกำซี่กรงแน่นจนข้อนิ้วซีดขาว แววตาคมสั่นไหวอย่างเห็นได้ชัด',
          quote: highHunterBond
            ? '"เสียงเพลงนี้... ข้านึกว่าสูญหายไปจากยาร์แธมแล้ว ขอบใจเจ้ามาก ถ้าเจ้ายังอยู่ข้างข้า ข้าคงไม่มีวันกลายร่างเป็นอสูรอีก"'
            : '"...เก็บเสียงเพลงนี้ไว้ให้ดี อย่าปล่อยให้มันดังตอนศาสนจักรเดินผ่านมา แต่... ข้าดีใจนะที่ได้ยินมันอีกครั้ง"',
          effect: { intimacy: 10, guardedness: -8, familiarity: 6, sanity: 8 },
          hunterPose: 'soft',
          feedbackType: 'affection',
        };
    }
  }

  // Bloody Crow of Cainhurst — strictly slow-burn romance (+2..+5 affinity, -2..-4 guardedness)
  switch (itemKey) {
    case 'royalBloodElixir':
      return {
        speaker: 'อีกาโลหิต',
        text: 'ดวงตาใต้หน้ากากเหล็กเบิกกว้างด้วยความปีติยินดีอันเย็นเยียบ เมื่อเขารับขวดยาโลหิตปรุงพิเศษสูตรราชวงศ์ไป ประกายสีชาดจากคมดาบชิคาเงะก็สงบลงอย่างสง่างาม',
        quote:
          '"...ตำรับโลหิตของราชสำนักเคนเฮิร์สต์ที่สาบสูญไปแล้ว! เจ้านี่ช่างทำให้ข้าประหลาดใจได้ไม่รู้จักจบสิ้นจริงๆ... ของกำนัลนี้ข้าจะตอบแทนด้วยความภักดีทั้งหมดที่ข้ามี"',
        effect: { crowAffinity: 5, crowGuardedness: -4, crowIntimacy: 5, crowObsession: 4, crowCurse: -6, sanity: 6 },
        crowPose: 'unmasked',
        feedbackType: 'affection',
      };
    case 'cainhurstCrest':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เสียงระฆังเงินหยุดสั่นไหวในทันใด อีกาโลหิตประคองตราสัญลักษณ์เงินเคนเฮิร์สต์โบราณด้วยถุงมือเกราะอย่างทะนุถนอม ก่อนจะเงยหน้ามองฟ้าหิมะแล้วเริ่มเล่าอดีตที่เขาไม่เคยเอ่ยกับใคร',
        quote:
          '"ครั้งหนึ่ง... ก่อนที่พวกเพชฌฆาตศาสนจักรจะเผาทำลายปราสาท ข้าเคยเป็นอัศวินผู้รักษาประตูบัลลังก์แห่งเคนเฮิร์สต์... บัดนี้เหลือเพียงข้ากับหน้ากากเหล็กใบนี้ ขอบใจเจ้าที่ยังคงจดจำเกียรติของตระกูลข้า"',
        effect: { crowAffinity: 5, crowGuardedness: -4, crowIntimacy: 5, crowObsession: 4, crowCurse: 3 },
        crowPose: 'unmasked',
        feedbackType: 'affection',
      };
    case 'moonPerfume':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เขาฉีดละอองน้ำหอมดอกไม้จันทราเพียงหยดเดียวบนข้อมือเกราะเงิน กลิ่นหอมลึกลับคล้ายคืนหิมะใต้ดวงจันทร์แผ่ซ่านไปทั่วระเบียงหิน',
        quote:
          '"กลิ่นอันบริสุทธิ์เหนือโลกีย์... แม้แต่งานเลี้ยงเต้นรำในห้องโถงใหญ่ของเคนเฮิร์สต์ก็ไม่เคยมีกลิ่นใดตรึงใจข้าได้เท่านี้เลย หมอน้อย"',
        effect: { crowAffinity: 5, crowGuardedness: -4, crowIntimacy: 4, crowObsession: 3, crowCurse: -3, sanity: 6 },
        crowPose: highCrowBond ? 'unmasked' : 'chikage',
        feedbackType: 'affection',
      };
    case 'whetstone':
      return {
        speaker: 'อีกาโลหิต',
        text: 'อีกาโลหิตปรายตามองหินลับอาวุธหยาบๆ ในมือคุณอย่างขบขันเล็กน้อยก่อนจะแตะด้ามดาบชิคาเงะเบาๆ',
        quote:
          '"ดาบชิคาเงะหล่อเลี้ยงด้วยโลหิต หาใช่หินหยาบๆ ของพวกนักล่าสามัญ... เอาเถอะ ข้าจะถือว่าเจ้ามีเจตนาดีก็แล้วกัน"',
        effect: { crowAffinity: 2, crowGuardedness: -2 },
        crowPose: 'arrogant',
        feedbackType: 'affection',
      };
    case 'doctorBloodVial':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เขาหมุนขวดเลือดหมอปรุงพิเศษดูภายใต้แสงจันทร์อย่างวิเคราะห์ ก่อนจะยิ้มมุมปากอย่างพอใจ',
        quote:
          '"ฝีมือการกลั่นเลือดของเจ้าประณีตไม่เลวเลย แม้จะยังห่างจากตำรับราชวงศ์อยู่บ้าง แต่ก็ดีกว่าขวดเลือดขยะของศาสนจักรลิบลับ"',
        effect: { crowAffinity: 4, crowGuardedness: -3, sanity: 4 },
        crowPose: 'arrogant',
        feedbackType: 'affection',
      };
    case 'lumenBandage':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เขามองผ้าพันแผลชุบสมุนไพรลูเมนด้วยท่าทีสงบนิ่ง ก่อนจะยอมรับไปเก็บไว้ในกระเป๋าข้างเอว',
        quote: '"สำหรับแผลจากคมดาบ ข้าไม่ค่อยได้ใช้มันหรอก... แต่กลิ่นลูเมนนี่ก็ช่วยให้คืนนี้เงียบสงบดี"',
        effect: { crowAffinity: 3, crowGuardedness: -2, sanity: 3 },
        crowPose: 'arrogant',
        feedbackType: 'affection',
      };
    case 'warmHerbTea':
      return {
        speaker: 'อีกาโลหิต',
        text: 'อีกาโลหิตเอียงคอรับถ้วยชาสมุนไพรอุ่นๆ ไปจิบช้าๆ พลางมองหิมะที่โปรยปรายเหนือหน้าผา',
        quote: '"ชาอุ่นท่ามกลางพายุหิมะ... เจ้ารู้จักวิธีเอาใจขุนนางที่หนาวเหน็บดีนี่นะ"',
        effect: { crowAffinity: 3, crowGuardedness: -2, sanity: 4 },
        crowPose: 'arrogant',
        feedbackType: 'affection',
      };
    case 'lumen':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เขาใช้นิ้วมือในถุงมือเกราะเงินคีบก้านดอกลูเมนขึ้นพิจารณาท่ามกลางแสงจันทร์ เสียงกระดิ่งเงินบนเสื้อคลุมขยับกริ๊งเบาๆ',
        quote: highCrowBond
          ? '"บุปผาดาราที่เติบโตจากมือของเจ้า... งดงามกว่าดอกไม้แช่แข็งในเรือนกระจกเคนเฮิร์สต์เสียอีก"'
          : '"หึ ดอกไม้สามัญของยาร์แธม... แต่เพราะเจ้าเป็นคนเก็บ ข้าจะยอมรับไว้ประดับเสื้อคลุมสักคืน"',
        effect: { crowAffinity: 3, crowGuardedness: -2, sanity: 4 },
        crowPose: highCrowBond ? 'unmasked' : 'arrogant',
        feedbackType: 'affection',
      };
    case 'bloodRose':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เมื่อเห็นกุหลาบโลหิตสีแดงฉาน อีกาโลหิตหยุดนิ่งลงทันที ก่อนจะโน้มตัวลงรับมาแตะไว้ใกล้หน้ากากเหล็กอย่างให้เกียรติสูงสุด',
        quote: highCrowBond
          ? '"สีแดงนี้คู่ควรกับราชบัลลังก์หิมะ... เจ้ารู้ใจข้ามากขึ้นทุกคืนแล้วสินะ หมอน้อย"'
          : '"กุหลาบที่ดื่มเลือดยาร์แธมจนเบ่งบาน... น่าประหลาดใจที่เจ้าเข้าใจรสนิยมของตระกูลเคนเฮิร์สต์"',
        effect: { crowAffinity: 5, crowGuardedness: -4 },
        crowPose: highCrowBond ? 'unmasked' : 'chikage',
        feedbackType: 'affection',
      };
    case 'moonFlower':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เกล็ดหิมะรอบกายเขาราวกับล่องลอยช้าลงเมื่อแสงจันทร์ของดอกไม้ส่องกระทบเกราะหน้ากากเหล็ก อีกาโลหิตประทับมือลงบนอกขวาคำนับอย่างสง่างาม',
        quote: '"ความงดงามเหนือโลกีย์... แม้แต่อดีตราชินีแอนนาลีสก็คงหันมามองของกำนัลชิ้นนี้ด้วยความพิศวง"',
        effect: { crowAffinity: 5, crowGuardedness: -4, sanity: 6 },
        crowPose: 'unmasked',
        feedbackType: 'affection',
      };
    case 'subterraneanFruit':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เขาหมุนผลไม้ใต้ดินสีชาดเล่นบนปลายนิ้วอย่างพินิจพิเคราะห์ ก่อนจะเก็บเข้ากระเป๋าหนังข้างเอวอย่างระมัดระวัง',
        quote: '"ของจากใต้ดินมืด... แต่สีแดงฉานไม่เลวเลย ข้าจะเก็บไว้ลิ้มรสตอนกลับถึงระเบียงหิมะก็แล้วกัน"',
        effect: { crowAffinity: 3, crowGuardedness: -2 },
        crowPose: 'arrogant',
        feedbackType: 'affection',
      };
    case 'bloodElixir':
      return {
        speaker: 'อีกาโลหิต',
        text: 'ไอสีแดงจากยาโลหิตปรุงพิเศษสั่นพ้องกับดาบชิคาเงะที่ข้างเอวของเขา อีกาโลหิตพ่นลมหายใจแผ่วเบาใต้หน้ากากด้วยความพึงพอใจอันเยือกเย็น',
        quote: highCrowBond
          ? '"เจ้ารู้วิธีปลอบคำสาปของชิคาเงะ... ช่างอันตรายนัก ถ้าเจ้ายังอ่อนโยนกับข้าเช่นนี้ ข้าอาจไม่อาจปล่อยเจ้ากลับไปในกรงหินนั่นอีกแล้ว"'
          : '"กลิ่นบริสุทธิ์ผิดคาด... ฝีมือปรุงโอสถของเจ้ามีค่ายิ่งกว่ายาขยะของศาสนจักรเป็นร้อยเท่า"',
        effect: { crowAffinity: 5, crowGuardedness: -4, crowIntimacy: 4, crowObsession: 3, crowCurse: -5, sanity: 5 },
        crowPose: highCrowBond ? 'unmasked' : 'chikage',
        feedbackType: 'affection',
      };
    case 'bread':
      return {
        speaker: 'อีกาโลหิต',
        text: 'อีกาโลหิตก้มมองก้อนขนมปังแข็งเก่าในมือคุณก่อนจะระเบิดเสียงหัวเราะเยาะต่ำๆ ในลำคออย่างดูแคลน เกราะแขนเงินปัดมันเบาๆ ราวกับปัดเศษฝุ่น',
        quote:
          '"ฮ่าๆๆ! กล้าดีนักนะที่เอาเศษขนมปังแข็งของนักโทษต่ำชั้นมามอบให้ขุนนางแห่งเคนเฮิร์สต์... เจ้าคิดจะท้าทายรสนิยมของข้า หรือแค่ไร้เดียงสาเกินเยียวยากันแน่?"',
        effect: { crowAffinity: -2, crowGuardedness: 3 },
        crowPose: 'arrogant',
        feedbackType: 'obsession',
      };
    case 'herb':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เขาก้มมองมัดสมุนไพรห้ามเลือดแล้วแตะรอยบากเล็กๆ บนแขนเกราะเงินอย่างครุ่นคิด',
        quote: '"อัศวินโลหิตไม่ต้องการสมุนไพรของมนุษย์สามัญ... แต่เจตนาของเจ้านับว่าไม่น่ารังเกียจ"',
        effect: { crowAffinity: 2, crowGuardedness: -2 },
        crowPose: 'arrogant',
        feedbackType: 'affection',
      };
    case 'locket':
      return {
        speaker: 'อีกาโลหิต',
        text: 'เสียงดนตรีเก่าแก่ก้องสะท้อนไปทั่วลานหิน อีกาโลหิตนิ่งเงียบไปครู่ใหญ่ก่อนจะค่อยๆ แตะหน้ากากเหล็กของตนเองเบาๆ ด้วยความอาลัยลึกซึ้ง',
        quote: '"...ในคืนที่หิมะตกก่อนการล่มสลาย ปราสาทเคนเฮิร์สต์ก็เคยมีเสียงดนตรีเช่นนี้ ขอบใจเจ้าจริงๆ ที่ทำให้ข้านึกมันออกอีกครั้ง"',
        effect: { crowAffinity: 5, crowGuardedness: -4, sanity: 6 },
        crowPose: 'unmasked',
        feedbackType: 'affection',
      };
  }
}
