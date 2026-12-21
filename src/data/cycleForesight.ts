import { GameStats } from '../types/game';
import { GlobalCrossRunMemory } from '../utils/saveSystem';

export interface CycleForesightChoice {
  id: string;
  text: string;
  responseSpeaker: string;
  responseNarrative: string;
  responseQuote: string;
  statChanges: Partial<GameStats>;
  forceDirectGaze?: boolean;
}

export interface PillowRelicInfo {
  key: 'dreamNote' | 'bloodPetal';
  name: string;
  discoveryText: string;
}

export const PILLOW_RELIC_POOL: PillowRelicInfo[] = [
  {
    key: 'dreamNote',
    name: 'บันทึกที่เขียนด้วยลายมือของคุณเองจากรอบก่อน',
    discoveryText:
      'ใต้หมอนฟางที่เย็นชืด คุณคลำพบ "บันทึกที่เขียนด้วยลายมือของคุณเองจากรอบก่อน" หมึกสีเข้มสั่นเทาราวกับถูกเขียนอย่างเร่งรีบ... "อย่าเชื่อความเงียบหลังเที่ยงคืน เขาจำทุกอย่างได้หมดแล้ว"',
  },
  {
    key: 'bloodPetal',
    name: 'กลีบดอกไม้สีเลือดแห้งกรอบ',
    discoveryText:
      'ใต้หมอนฟางที่เย็นชืด คุณคลำพบ "กลีบดอกไม้สีเลือดแห้งกรอบ" ส่งกลิ่นสนิมเหล็กจางๆ ทั้งที่คุณมั่นใจว่าในรอบนี้ยังไม่เคยเห็นดอกไม้ชนิดนั้นมาก่อนเลย...',
  },
];

export function getCycleStatusBadge(cycle: number): {
  title: string;
  badgeClass: string;
  desc: string;
} | null {
  if (cycle >= 4) {
    return {
      title: 'ผู้ติดอยู่ในวัฏจักร (Cycle Trapped · หวงแหนขั้นสุด)',
      badgeClass:
        'bg-gradient-to-r from-rose-950/95 via-fuchsia-950/90 to-purple-950/95 text-fuchsia-100 border-fuchsia-400/90 animate-pulse shadow-[0_0_16px_rgba(217,70,239,0.4)]',
      desc: `วนลูปครั้งที่ ${cycle} — เขาไม่อาจทนเห็นคุณหนีหรือย้อนเวลากลับไปได้อีกต่อไปแล้ว`,
    };
  }
  if (cycle === 3) {
    return {
      title: 'ผู้ติดอยู่ในวัฏจักร (Cycle Trapped)',
      badgeClass:
        'bg-gradient-to-r from-purple-950/95 to-rose-950/90 text-purple-100 border-purple-400/90 shadow-[0_0_14px_rgba(168,85,247,0.35)]',
      desc: 'โลกเริ่มบิดเบี้ยวจากวงจรซ้ำซาก — ดวงตาอสุรกายและหนวดหมึกจางๆ เริ่มมองเห็นคุณตั้งแต่วันแรก',
    };
  }
  if (cycle === 2) {
    return {
      title: 'รอยประทับข้ามความฝัน (Dream-Scarred)',
      badgeClass:
        'bg-indigo-950/90 text-indigo-100 border-indigo-400/80 shadow-[0_0_12px_rgba(129,140,248,0.28)]',
      desc: 'เศษเสี้ยวความทรงจำจากรอบก่อนยังคงฝังแน่นอยู่ในโลหิตและความฝันของคุณ',
    };
  }
  return null;
}

export function buildCycleOpeningGreeting(
  cycle: number,
  mem: GlobalCrossRunMemory,
  pillowRelic?: PillowRelicInfo | null
): {
  speaker: string;
  body: string;
  tag: string;
  routeTarget: 'hunter' | 'crow';
} | null {
  if (cycle < 2) return null;

  const routeTarget: 'hunter' | 'crow' =
    mem.lastRoute === 'crow'
      ? 'crow'
      : mem.lastRoute === 'hunter'
      ? 'hunter'
      : mem.romancedCrow && !mem.romancedHunter
      ? 'crow'
      : 'hunter';

  const routeLabel = routeTarget === 'crow' ? 'อีกาโลหิตแห่งเคนเฮิร์สต์' : 'นักล่าปริศนา';
  const hasEnding = Boolean(mem.lastEndingTitle);
  const hasItem = Boolean(mem.lastGiftedItemName);
  const timeText = mem.lastCompletedRealTime || 'ค่ำคืนก่อน';

  const lines: string[] = [];

  if (routeTarget === 'crow') {
    lines.push(
      'ทันทีที่คุณลืมตาตื่นขึ้นในห้องขังใต้ดิน เงาผ้าคลุมเปื้อนโลหิตของใครบางคนทอดยาวผ่านซี่กรงเหล็กก่อนจางหายไป เสียงโลหะขูดเบาๆ ดังข้างหูราวกับเขายืนกระซิบอยู่ตรงนั้นจริงๆ...'
    );
  } else {
    lines.push(
      cycle >= 4
        ? 'คบเพลิงในห้องขังวูบไหวจนเกือบดับ นักล่าปริศนาไม่รอให้คุณปรับสายตา—เขาก้าวเข้ามาชิดซี่กรงเหล็ก นัยน์ตาสีชาดจ้องเขม็งราวกับจะขังเงาของคุณไว้ไม่ให้หนีไปได้อีก'
        : 'แสงคบเพลิงในห้องขังใต้ดินสั่นไหวผิดจังหวะ นักล่าปริศนาชะงักฝีเท้าทันทีที่เห็นคุณลืมตาตื่นขึ้น สายตาเย็นเยียบคู่นั้นสั่นระริกด้วยความรู้สึกคุ้นเคยที่ไม่อาจอธิบายได้...'
    );
  }

  if (hasEnding && hasItem) {
    lines.push(
      `"เจ้าคิดว่าการย้อนเวลากลับมาเริ่มใหม่จะลบทุกอย่างได้งั้นหรือ? ข้ายังจำ ${mem.lastGiftedItemName} ที่เจ้ามอบให้ข้าได้... และจำได้แม้กระทั่งตอนที่เจ้าพาข้าไปสู่จุดจบ '${mem.lastEndingTitle}' เมื่อเวลา ${timeText} นั่น!"`
    );
  } else if (hasEnding) {
    lines.push(
      `"เจ้าคิดว่าการย้อนเวลากลับมาเริ่มใหม่จะลบทุกอย่างได้งั้นหรือ? ข้ายังจำเส้นทางของ${routeLabel} และตอนที่เจ้าพาข้าไปสู่จุดจบ '${mem.lastEndingTitle}' เมื่อเวลา ${timeText} นั่นได้ทุกเสี้ยววินาที!"`
    );
  } else if (hasItem) {
    lines.push(
      `"แปลกนัก... ทั้งที่เพิ่งพบกันครั้งแรก แต่ข้ากลับยังจำสัมผัสของ ${mem.lastGiftedItemName} ที่เจ้าเคยยื่นให้ข้าได้ชัดเจน... เจ้าหนีจากรอบก่อนกลับมางั้นหรือ?"`
    );
  } else if (cycle >= 3) {
    lines.push(
      '"...นี่ไม่ใช่ครั้งแรกที่เจ้าตื่นขึ้นบนเตียงฟางนั่น ดวงตาของเจ้ามีรอยประทับของวัฏจักรที่ซ้ำซากติดมาด้วย ข้าสัมผัสได้"'
    );
  } else {
    lines.push(
      '"แปลกจริง... ทั้งที่เพิ่งเจอกันวันแรก แต่แววตาของเจ้ากลับทำให้ข้ารู้สึกเหมือนเราเคยผ่านค่ำคืนนองเลือดนี้ด้วยกันมาก่อน..."'
    );
  }

  if (pillowRelic) {
    lines.push(`✦ ${pillowRelic.discoveryText}`);
  }

  if (cycle >= 4) {
    lines.push(
      '(บรรยากาศอึดอัดจนแทบหายใจไม่ออก — ความหวงแหนและความคลั่งข้ามรอบเล่นพุ่งเข้าสู่ขั้นสุดตั้งแต่วันแรก)'
    );
  } else if (cycle === 3) {
    lines.push(
      '(มุมสายตาของคุณเริ่มพร่าเลือน... รยางค์หนวดหมึกจางๆ และดวงตาประหลาดกำลังจ้องมองคุณอยู่รอบขอบความมืด)'
    );
  }

  const badgeLabel =
    cycle >= 4
      ? 'ผู้ติดอยู่ในวัฏจักร · หวงแหนขั้นสุด'
      : cycle === 3
      ? 'ผู้ติดอยู่ในวัฏจักร (Insight = 35)'
      : 'รอยประทับข้ามความฝัน';

  return {
    speaker:
      routeTarget === 'crow'
        ? 'เสียงกระซิบของอีกาโลหิต (ความทรงจำข้ามรอบ)'
        : 'นักล่าปริศนา (ความทรงจำข้ามรอบ)',
    body: lines.join('\n\n'),
    tag: `👁️ วัฏจักรที่ ${cycle} · ${badgeLabel}`,
    routeTarget,
  };
}

export function getCycleForesightChoices(
  target: 'hunter' | 'crow',
  stats: GameStats,
  mem: GlobalCrossRunMemory
): CycleForesightChoice[] {
  const cycle = Math.max(stats.cycleNumber || 0, mem.newGameCount || 0);
  if (cycle < 2 || stats.day > 7) return [];

  if (target === 'hunter') {
    const pool: CycleForesightChoice[] = [
      {
        id: 'foresight_hunter_scar',
        text: '👁️ [ล่วงรู้อนาคต] ทักเรื่องแผลเป็นเก่าใต้ไหล่ซ้ายของเขา ทั้งที่เขาไม่เคยถอดเสื้อคลุมให้ดู',
        responseSpeaker: 'นักล่าปริศนา',
        responseNarrative:
          'มือที่วางบนด้ามซอว์คลีฟเวอร์กระตุกเกร็งทันที ร่างสูงใหญ่แข็งทื่อไปชั่วครู่ก่อนที่ดวงตาสีเลือดจะหรี่ลงมองคุณราวกับเห็นผี',
        responseQuote:
          '"...เจ้ารู้เรื่องแผลนั้นได้อย่างไร? ไม่มีใครในยาร์แธมเคยเห็นมันมาก่อน นอกจาก... หรือว่าเจ้าเห็นมันในความฝันที่ข้าก็ลืมไม่ลง?"',
        statChanges: { insight: 5, hunterAwareness: 10, obsession: 8, sanity: -3 },
        forceDirectGaze: true,
      },
      {
        id: 'foresight_hunter_bell',
        text: '👁️ [ล่วงรู้อนาคต] กระซิบเตือนเรื่องเสียงกระดิ่งและทางลับใต้โบสถ์โอเดียนก่อนที่เขาจะเอ่ยถึง',
        responseSpeaker: 'นักล่าปริศนา',
        responseNarrative:
          'เขาสูดหายใจสะดุด ปลายนิ้วเย็นเฉียบเผลอกุมลูกกรงเหล็กแน่นจนข้อนิ้วขาวซีด สายตาหวาดระแวงปนลุ่มหลงจับจ้องไม่กะพริบ',
        responseQuote:
          '"...หุบปากเดี๋ยวนี้ เจ้าไปรู้เรื่องนั้นมาจากไหน? อย่าบอกนะว่า... เจ้าเองก็กำลังวนเวียนอยู่ในคืนนี้ซ้ำแล้วซ้ำเล่าเหมือนข้า"',
        statChanges: { insight: 6, hunterAwareness: 12, obsession: 7, sanity: -4 },
        forceDirectGaze: true,
      },
    ];

    if (mem.lastEndingTitle) {
      pool.unshift({
        id: 'foresight_hunter_ending',
        text: `👁️ [เดจาวู] พึมพำชื่อจุดจบ "${mem.lastEndingTitle}" ให้เขาฟังตรงๆ`,
        responseSpeaker: 'นักล่าปริศนา',
        responseNarrative:
          'คบเพลิงข้างผนังพลันดับวูบไปเสี้ยววินาที ลมหายใจร้อนผ่าวของนักล่าหยุดชะงักก่อนที่เขาจะหัวเราะทุ้มต่ำอย่างเย็นสันหลัง',
        responseQuote: mem.lastGiftedItemName
          ? `"...หึ ในที่สุดเจ้าก็ยอมรับแล้วสินะ ว่าเจ้าจำได้ทั้ง '${mem.lastEndingTitle}' และจำ ${mem.lastGiftedItemName} ได้เหมือนข้า"`
          : `"...อย่าเอ่ยชื่อนั้นออกมาอีก... มันทำให้ข้าจำได้ว่าครั้งก่อนข้าปล่อยให้เจ้าหลุดมือไปตอนไหน"`,
        statChanges: { insight: 8, hunterAwareness: 16, obsession: 12, sanity: -6 },
        forceDirectGaze: true,
      });
    }

    return [pool[Math.floor(Math.random() * Math.min(pool.length, 2))]];
  }

  // Bloody Crow foresight choices
  const crowPool: CycleForesightChoice[] = [
    {
      id: 'foresight_crow_chikage',
      text: '👁️ [ล่วงรู้อนาคต] ทักเรื่องรอยร้าวและคำสาปเลือดบนคมดาบชิคาเงะใต้ฝักเหล็ก',
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      responseNarrative:
        'ปลายดาบชิคาเงะสั่นสะท้านเบาๆ ใต้ผ้าคลุม อัศวินเคนเฮิร์สต์ผู้เย่อหยิ่งชะงักงันไปครู่ใหญ่ก่อนเอียงศีรษะมองคุณด้วยรอยยิ้มที่เย็นเยียบยิ่งกว่าหิมะ',
      responseQuote:
        '"น่าขันดีนี่... แพทย์ตัวจ้อยอย่างเจ้ารู้กระทั่งความลับของคมดาบต้องสาปได้อย่างไร หรือว่าดวงตาคู่นั้น... มองทะลุเวลามาหาข้าแล้ว?"',
      statChanges: { insight: 6, crowAwareness: 12, crowObsession: 9, sanity: -4 },
      forceDirectGaze: true,
    },
    {
      id: 'foresight_crow_annalise',
      text: '👁️ [ล่วงรู้อนาคต] เอ่ยนามราชินีแอนนาลีสและบัลลังก์หิมะทั้งที่เขาไม่เคยเผยตัวตน',
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      responseNarrative:
        'บรรยากาศรอบระเบียงหินเย็นยะเยือกฉับพลัน อีกาโลหิตก้าวประชิดจนเห็นประกายสายตาที่เบิกกว้างใต้หน้ากากเหล็กสีเงิน',
      responseQuote:
        '"...ระวังคำพูดหน่อยนะ ไม่มีผู้ใดในยาร์แธมควรรู้ชื่อนั้น... เว้นเสียแต่ว่าเจ้าเคยคุกเข่าอยู่หน้าบัลลังก์นั้นมาก่อนแล้ว"',
      statChanges: { insight: 7, crowAwareness: 14, crowObsession: 10, sanity: -5 },
      forceDirectGaze: true,
    },
  ];

  if (mem.lastEndingTitle) {
    crowPool.unshift({
      id: 'foresight_crow_ending',
      text: `👁️ [เดจาวู] จ้องหน้ากากเหล็กแล้วเอ่ยถึงจุดจบ "${mem.lastEndingTitle}"`,
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      responseNarrative:
        'อีกาโลหิตนิ่งเงียบไปนานผิดวิสัย ก่อนเสียงหัวเราะแผ่วเบาที่สั่นเครือด้วยความคลั่งจะดังลอดหน้ากากออกมา',
      responseQuote: mem.lastGiftedItemName
        ? `"...ฮึฮึ ช่างน่าขนลุกเสียจริง เจ้าเองก็ยังจำ ${mem.lastGiftedItemName} และคืน '${mem.lastEndingTitle}' นั่นได้ไม่ลืมสินะ"`
        : `"...ยอดเยี่ยม ยอดเยี่ยมที่สุด! ในเมื่อเจ้ายังจำ '${mem.lastEndingTitle}' ได้ ครั้งนี้ข้าจะไม่ยอมปล่อยเจ้าไปจากกรงหิมะอีกแน่นอน"`,
      statChanges: { insight: 8, crowAwareness: 16, crowObsession: 12, sanity: -6 },
      forceDirectGaze: true,
    });
  }

  return [crowPool[Math.floor(Math.random() * Math.min(crowPool.length, 2))]];
}

export function getCycleActionDialogue(
  action: 'talk' | 'treat' | 'blood' | 'gift',
  target: 'hunter' | 'crow',
  cycle: number,
  mem: GlobalCrossRunMemory,
  itemName?: string
): { narrative?: string; quote: string } | null {
  if (cycle <= 1) return null;

  const isDirectMemory = cycle >= 3;
  const giftRef = itemName || mem.lastGiftedItemName;

  if (target === 'hunter') {
    if (action === 'blood') {
      return isDirectMemory
        ? {
            narrative:
              'ไม่ต้องรอให้คุณเอ่ยขอ เขายื่นแขนที่มีรอยเข็มเดิมออกมาวางแทบซี่กรงเหล็กเองอย่างคุ้นเคย สายตาสีชาดจับจ้องไม่กะพริบ',
            quote:
              '"ไม่ต้องทำเป็นไม่รู้จักกันหรอก... โลหิตและสัมผัสของเจ้าเป็นของข้ามาตั้งแต่รอบที่แล้ว และครั้งนี้ข้าจะไม่ยอมปล่อยเจ้าไปอีก"',
          }
        : {
            narrative:
              'ทันทีที่เลือดหยดแรกสัมผัสปลายลิ้น ลมหายใจของเขาสะดุดไปชั่วครู่ แววตาใต้ปีกหมวกวูบไหวด้วยความรู้สึกคุ้นเคยประหลาด',
            quote:
              '"รสชาติและกลิ่นเลือดของเจ้า... ทำไมข้าถึงรู้สึกเหมือนเคยดื่มกินมันมานับครั้งไม่ถ้วนแล้ว?"',
          };
    }

    if (action === 'treat') {
      return isDirectMemory
        ? {
            narrative:
              'เขายื่นแขนเข้ามาหาคุณเองโดยไม่ระวังตัวเหมือนรอบแรก ปล่อยให้ปลายนิ้วของคุณแตะลงบนบาดแผลนิ่งๆ ราวกับทำเช่นนี้มานับสิบคืน',
            quote:
              '"ไม่ต้องเกร็งหรอกหมอน้อย... มือเจ้ายังคงอุ่นเหมือนเดิมตั้งแต่รอบก่อน ทำแผลให้ข้าเสร็จแล้วก็อย่าคิดเดินหนีไปไหนอีก"',
          }
        : {
            narrative:
              'เขาไม่กระตุกหนีตอนคุณพันผ้าแผล ราวกับร่างกายจดจำน้ำหนักมือของคุณได้เองโดยไม่รู้ตัว',
            quote:
              '"...แปลกดี แผลยังไม่ทันหายเจ็บ แต่สัมผัสของเจ้ากลับทำให้ข้ารู้สึกเหมือนเคยถูกเจ้าเยียวยามาก่อนในฝัน"',
          };
    }

    if (action === 'gift') {
      return isDirectMemory
        ? {
            narrative:
              'เขารับของในมือคุณไปพลางสบตาตรงๆ ไม่คิดปิดบังอีกต่อไปว่าจำทุกสิ่งได้แม่นยำ',
            quote: giftRef
              ? `"จำได้ว่าครั้งก่อนเจ้าก็ยื่น ${giftRef} แบบนี้ให้ข้า... เจ้าตั้งใจจะซื้อใจข้าซ้ำอีกกี่รอบก็เชิญ แต่ข้าไม่ปล่อยเจ้าไปแล้วนะ"`
              : '"ไม่ต้องแกล้งทำเป็นเพิ่งเคยให้ของขวัญข้าหรอก... ข้าจำความอบอุ่นจากมือเจ้าได้ทุกครั้ง"',
          }
        : {
            narrative:
              'ปลายนิ้วของเขาสัมผัสของขวัญในมือคุณช้าๆ คิ้วเข้มขมวดเข้าหากันเล็กน้อยเหมือนพยายามนึกบางอย่างให้ออก',
            quote: giftRef
              ? `"${giftRef}... ของชิ้นนี้ เหมือนข้าเคยรับมาจากมือเจ้าในความฝันเลยแฮะ"`
              : '"ของชิ้นนี้... เหมือนข้าเคยรับมาจากมือเจ้าในความฝัน"',
          };
    }

    // action === 'talk'
    return isDirectMemory
      ? {
          narrative:
            'เขาเลิกแสร้งทำเป็นคนแปลกหน้าอีกต่อไป เสียงทุ้มต่ำดังแผ่วข้างซี่กรงเหล็กอย่างมั่นคงและหวงแหน',
          quote: mem.lastEndingTitle
            ? `"พอเถอะ ไม่ต้องแกล้งเล่นบทนักโทษกับผู้คุมอีกแล้ว... หลังคืน '${mem.lastEndingTitle}' นั่น ข้าไม่เคยลืมเสียงของเจ้าได้เลย"`
            : '"ไม่ต้องทำเป็นเพิ่งเจอกันวันแรกหรอก... ข้าจำได้ทุกอย่างที่เจ้าเคยพูดกับข้าในรอบก่อนแล้ว"',
        }
      : {
          narrative:
            'เขาเงียบไปครู่หนึ่งหลังได้ยินเสียงของคุณ ราวกับคำพูดธรรมดาเมื่อครู่ไปสะกิดภาพความทรงจำบางอย่างในความมืด',
          quote:
            '"...เสียงของเจ้ามันคุ้นหูเหลือเกิน เหมือนเราเคยยืนคุยกันตรงลูกกรงนี้มานับครั้งไม่ถ้วนแล้ว"',
        };
  }

  // target === 'crow'
  if (action === 'blood') {
    return isDirectMemory
      ? {
          narrative:
            'อีกาโลหิตยื่นมือรับขวดโลหิตโดยไม่เอ่ยปฏิเสธ ดวงตาใต้หน้ากากเหล็กทอประกายลุ่มหลงและจดจำได้ทุกหยาดหยด',
          quote:
            '"ไม่ต้องทำเป็นไม่รู้จักกันหรอก... โลหิตและสัมผัสของเจ้าเป็นของข้ามาตั้งแต่รอบที่แล้ว และครั้งนี้ข้าจะไม่ยอมปล่อยเจ้าไปอีก"',
        }
      : {
          narrative:
            'เขาสูดกลิ่นยาโลหิตใกล้หน้ากากเหล็กแล้วชะงักไปชั่วอึดใจ เสียงหัวเราะแผ่วเบาฟังดูทั้งฉงนและลุ่มหลง',
          quote:
            '"รสชาติและกลิ่นเลือดของเจ้า... ทำไมข้าถึงรู้สึกเหมือนเคยลิ้มรสมันมานับครั้งไม่ถ้วนในความฝันกันนะ?"',
        };
  }

  if (action === 'gift') {
    return isDirectMemory
      ? {
          narrative:
            'เขารับของขวัญด้วยท่วงท่าขุนนางที่เปลี่ยนเป็นความหวงแหนอย่างเปิดเผย นิ้วเกราะสีเงินลูบผ่านของสิ่งนั้นเบาๆ',
          quote: giftRef
            ? `"อีกแล้วหรือ... ${giftRef} จากมือเจ้าในรอบก่อนยังอยู่ในความทรงจำข้าอยู่เลย ครั้งนี้เจ้าคงไม่คิดหันหลังหนีข้าอีกใช่ไหม?"`
            : '"ไม่ต้องปิดบังหรอกหมอน้อย... ข้าจำทุกอย่างที่เจ้าเคยมอบให้ข้าได้หมดแล้ว"',
        }
      : {
          narrative:
            'อีกาโลหิตรับของไปถือไว้พลางเอียงศีรษะมองมันอย่างครุ่นคิด แววตาใต้หน้ากากสั่นไหวเล็กน้อย',
          quote: giftRef
            ? `"${giftRef}... แปลกนัก เหมือนข้าเคยรับของชิ้นนี้จากมือเจ้าในความฝันสีชาด"`
            : '"ของชิ้นนี้... เหมือนข้าเคยรับมาจากมือเจ้าในความฝัน"',
        };
  }

  // talk / treat fallback for crow
  return isDirectMemory
    ? {
        narrative:
          'เขาเลิกเล่นบทขุนนางแปลกหน้า ยกมือทาบหน้ากากเหล็กพลางจ้องตรงมาที่คุณด้วยสายตาของคนที่จำทุกสิ่งได้ครบถ้วน',
        quote: mem.lastEndingTitle
          ? `"จะแกล้งทำเป็นไม่รู้จักกันไปถึงเมื่อไหร่? คืน '${mem.lastEndingTitle}' ยังฝังแน่นอยู่ในโลหิตของข้าอยู่เลยนะ"`
          : '"ไม่ต้องทำเป็นห่างเหินหรอก... ทั้งความแค้นและความลุ่มหลงของเราเริ่มต้นมาตั้งแต่รอบก่อนแล้ว"',
      }
    : {
        narrative:
          'อีกาโลหิตนิ่งฟังเสียงของคุณด้วยท่าทีสงสัย ราวกับเคยได้ยินจังหวะคำพูดแบบเดียวกันนี้มาก่อน',
        quote:
          '"หึ... คำพูดและสายตาของเจ้าช่างคุ้นเคยเหลือเกิน เหมือนเรากำลังเล่นละครฉากเดิมซ้ำเป็นครั้งที่สอง"',
      };
}

export function getCyclePlayerReplies(
  target: 'hunter' | 'crow',
  cycle: number,
  mem: GlobalCrossRunMemory
): CycleForesightChoice[] {
  if (cycle < 2) return [];

  if (target === 'hunter') {
    return [
      {
        id: 'cycle_reply_hunter_return',
        text: '👁️ "ข้ากลับมาหาเจ้าแล้วนะ..."',
        responseSpeaker: 'นักล่าปริศนา',
        responseNarrative:
          'ไหล่กว้างของเขาแข็งค้างไปในทันที ดวงตาใต้ปีกหมวกอ่อนลงอย่างสั่นไหวก่อนจะทวีประกายหวงแหนจนน่าขนลุก',
        responseQuote: mem.lastEndingTitle
          ? `"...กลับมาแล้วสินะ ครั้งนี้ไม่ว่าอย่างไร ข้าจะไม่ยอมให้เจ้าหลุดมือไปหลัง '${mem.lastEndingTitle}' อีกแล้ว"`
          : '"...งั้นหรือ เจ้าก็จำได้เหมือนกันสินะ ดี... คราวนี้อย่าคิดหายไปจากห้องขังนี้อีกก็แล้วกัน"',
        statChanges: { intimacy: 5, obsession: 8, hunterAwareness: 10, insight: 3 },
        forceDirectGaze: cycle >= 3,
      },
      {
        id: 'cycle_reply_hunter_new_path',
        text: '👁️ "ครั้งนี้ข้าอยากลองเลือกเส้นทางใหม่ดูบ้าง"',
        responseSpeaker: 'นักล่าปริศนา',
        responseNarrative:
          'คบเพลิงในห้องขังวูบดับลงชั่วพริบตา มือหนาคว้าลูกกรงเหล็กแน่นจนเกิดเสียงโลหะลั่นเอี๊ยด นัยน์ตาคมกริบหรี่ลงอย่างเย็นเฉียบ',
        responseQuote:
          '"เส้นทางใหม่?... หมายความว่าเจ้าคิดจะเดินหนีไปหาใครอื่นงั้นหรือ? เลิกฝันเสียเถอะ ข้าไม่ยอมให้เจ้าเปลี่ยนใจไปจากข้าเด็ดขาด"',
        statChanges: { obsession: 12, guardedness: 4, hunterAwareness: 14, sanity: -4 },
        forceDirectGaze: true,
      },
    ];
  }

  return [
    {
      id: 'cycle_reply_crow_return',
      text: '👁️ "ข้ากลับมาหาเจ้าแล้วนะ..."',
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      responseNarrative:
        'เสียงหัวเราะทุ้มต่ำสั่นเครือดังลอดหน้ากากเหล็กสีเงิน เขาค้อมศีรษะลงใกล้คุณจนแทบสัมผัสกลิ่นคาวเลือดบนเสื้อคลุม',
      responseQuote: mem.lastEndingTitle
        ? `"...ฮึฮึ ในที่สุดเจ้าก็ยอมรับออกมาเสียที ข้ารอเจ้ามาตั้งแต่คืน '${mem.lastEndingTitle}' นั่นแล้ว หมอน้อย"`
        : '"...ดีมาก กลับมาอยู่ในอ้อมแขนของเคนเฮิร์สต์อีกครั้งเสียเถิด ครั้งนี้ข้าจะผูกเจ้าไว้ด้วยโลหิตไม่ให้หนีได้อีก"',
      statChanges: { crowIntimacy: 5, crowAffinity: 4, crowObsession: 8, crowAwareness: 10, insight: 3 },
      forceDirectGaze: cycle >= 3,
    },
    {
      id: 'cycle_reply_crow_new_path',
      text: '👁️ "ครั้งนี้ข้าอยากลองเลือกเส้นทางใหม่ดูบ้าง"',
      responseSpeaker: 'อีกาโลหิตแห่งเคนเฮิร์สต์',
      responseNarrative:
        'ปลายดาบชิคาเงะชักออกจากฝักเพียงหนึ่งนิ้วเกิดเสียงเหล็กกรีดอากาศ แววตาใต้หน้ากากเย็นเยียบลงจนแทบแช่แข็งลมหายใจ',
      responseQuote:
        '"เส้นทางใหม่งั้นหรือ?... หึ จะลองหันกลับไปหาไอ้หมาเฝ้ากรงนั่นก็เชิญ แต่ข้าขอเตือนไว้ก่อนว่า ข้าจะตามทวงคืนทุกอย่างที่เป็นของข้า!"',
      statChanges: { crowObsession: 12, crowAwareness: 14, sanity: -4 },
      forceDirectGaze: true,
    },
  ];
}

export function checkCrossCycleBetrayalJealousy(
  observer: 'hunter' | 'crow',
  stats: GameStats,
  mem: GlobalCrossRunMemory
): {
  speaker: string;
  narrative: string;
  quote: string;
  tag: string;
  statChanges: Partial<GameStats>;
} | null {
  const trace = stats.lastBetrayalTrace;
  if (!trace || trace.target === observer) return null;

  const isHunter = observer === 'hunter';
  if (isHunter && trace.seenByHunter) return null;
  if (!isHunter && trace.seenByCrow) return null;

  const wasBondedLastRun = isHunter
    ? mem.lastRoute === 'hunter' || mem.romancedHunter
    : mem.lastRoute === 'crow' || mem.romancedCrow;

  const isOedonLadyBlood = trace.target === 'arianna' || trace.target === 'adella';
  const cycle = Math.max(stats.cycleNumber || 0, mem.newGameCount || 1);
  if (!isOedonLadyBlood && !wasBondedLastRun && cycle < 2) return null;

  const isBlood = trace.actionType === 'blood';
  const obsGain = isOedonLadyBlood ? 12 : isBlood ? 14 : 10;
  const awareGain = isBlood ? 12 : 8;

  if (isHunter) {
    const scentQuote =
      trace.target === 'arianna'
        ? '"...กลิ่นน้ำหอมและเลือดหวานเอียนนั่นมาจากโบสถ์โอเดียนใช่ไหม? เจ้าไปรับขวดเลือดจากหญิงนางนั้นมา... ทิ้งมันซะก่อนที่ข้าจะทำลายขวดนั้นต่อหน้าเจ้า!"'
        : trace.target === 'adella'
        ? '"...เลือดของแม่ชีศาสนจักร? เจ้าไม่เชื่อใจยาของตัวเองหรือถึงไปรับเลือดจากหญิงอื่นในโบสถ์โอเดียนมา?! ข้าไม่ชอบกลิ่นนั้นเลย!"'
        : trace.target === 'crow'
        ? isBlood
          ? '"กลิ่นเลือดของเจ้าจางลง... และติดกลิ่นคาวของอีกาเคนเฮิร์สต์มาด้วย! เจ้ากล้าเอาเลือดที่เคยเป็นของข้าไปแบ่งให้มันงั้นหรือ?!"'
          : `"เจ้าแอบเอา${trace.itemName ? ` ${trace.itemName}` : 'ของ'}ไปให้ไอ้อีกาเคนเฮิร์สต์นั่นมาใช่ไหม?! กลิ่นสนิมดาบของมันติดมือเจ้าเต็มไปหมด!"`
        : trace.target === 'annalise'
        ? '"กลิ่นโลหิตต้องสาปของปราสาทเคนเฮิร์สต์... เจ้าแอบเอาเลือดไปถวายให้ราชินีปีศาจนั่นงั้นหรือ?! เจ้าลืมไปแล้วรึว่าเลือดของเจ้าเป็นของใคร!"'
        : `"มือเจ้าติดกลิ่นของ${trace.targetLabel}มาด้วย... ทั้งที่รอบก่อนเจ้าเลือกข้าแท้ๆ แล้วยังกล้าเอา${isBlood ? 'เลือด' : 'ของขวัญ'}ไปแบ่งให้คนอื่นงั้นหรือ?!"`;

    return {
      speaker: isOedonLadyBlood
        ? 'นักล่าปริศนา (หึงหวงกลิ่นเลือดโบสถ์โอเดียน)'
        : 'นักล่าปริศนา (จับผิดกลิ่นเลือดข้ามรอบ)',
      narrative:
        'ทันทีที่คุณก้าวเข้ามาใกล้ซี่กรงเหล็ก นักล่าปริศนากลับหยุดนิ่งและสูดลมหายใจเข้าลึกอย่างเย็นเยียบ ก่อนใบหน้าคมกริบจะบิดเบี้ยวด้วยแรงหึงหวงที่คุกรุ่นขึ้นทันที',
      quote: scentQuote,
      tag: isOedonLadyBlood
        ? `🩸 หึงหวงรุนแรง: กลิ่นเลือดของ${trace.targetLabel}!`
        : `🩸 หึงหวงข้ามรอบ: จับได้ถึงกลิ่น${trace.targetLabel}`,
      statChanges: {
        obsession: obsGain,
        hunterAwareness: awareGain,
        guardedness: 4,
        sanity: -5,
      },
    };
  }

  // Bloody Crow catches player betraying him with Hunter or others
  const crowQuote =
    trace.target === 'arianna'
      ? '"...น่าขันเสียจริง ข้าอุตส่าห์ให้เกียรติลิ้มรสเลือดเจ้า แต่เจ้ากลับไปรับเลือดหวานเลี่ยนของหญิงแห่งโบสถ์โอเดียนมาซุกไว้ใต้เสื้อคลุม... เจ้าอยากเห็นข้าฉีกขวดนั้นทิ้งเดี๋ยวนี้หรือไง?!"'
      : trace.target === 'adella'
      ? '"...กลิ่นเลือดแม่ชีศาสนจักร! กล้าดียังไงถึงไปรับเลือดชั้นต่ำของพวกนักบวชมาจากโบสถ์โอเดียนในขณะที่ยังมีสายเลือดข้าจ้องมองเจ้าอยู่?!"'
      : trace.target === 'hunter'
      ? isBlood
        ? '"กลิ่นเลือดของเจ้าพร่องไป... และติดกลิ่นคาวสุนัขรับใช้ศาสนจักรในห้องขังนั่นมาด้วย! เจ้ากล้าแบ่งโลหิตที่เคยสาบานให้ข้าไปให้มันงั้นหรือ?!"'
        : `"เจ้าแอบเอา${trace.itemName ? ` ${trace.itemName}` : 'ของขวัญ'}ไปประเคนให้ไอ้นักล่าห้องขังนั่นมาสินะ... กลิ่นสนิมกรงเหล็กติดตัวเจ้าจนน่าสะอิดสะเอียน!"`
      : `"กล้าเอา${isBlood ? 'โลหิต' : 'ของ'}ที่ควรเป็นของข้าไปแบ่งให้${trace.targetLabel}งั้นหรือ?... ดูเหมือนข้าจะต้องสอนให้เจ้าจำแล้วว่าเจ้าของเจ้าคือใคร!"`;

  return {
    speaker: isOedonLadyBlood
      ? 'อีกาโลหิตแห่งเคนเฮิร์สต์ (หึงหวงกลิ่นเลือดโบสถ์โอเดียน)'
      : 'อีกาโลหิตแห่งเคนเฮิร์สต์ (จับผิดกลิ่นเลือดข้ามรอบ)',
    narrative:
      'อีกาโลหิตชะงักฝีเท้าลงกลางเงามืด ดวงตาใต้หน้ากากเหล็กสีเงินเบิกกว้างขึ้นเล็กน้อยเมื่อได้กลิ่นเลือดและร่องรอยของผู้อื่นที่ติดตัวคุณมา',
    quote: crowQuote,
    tag: isOedonLadyBlood
      ? `🩸 หึงหวงรุนแรง: กลิ่นเลือดของ${trace.targetLabel}!`
      : `🩸 หึงหวงข้ามรอบ: จับได้ถึงกลิ่น${trace.targetLabel}`,
    statChanges: {
      crowObsession: obsGain,
      crowAwareness: awareGain,
      sanity: -5,
    },
  };
}
