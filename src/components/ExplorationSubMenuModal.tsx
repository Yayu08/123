import React, { useState } from 'react';
import {
  X,
  Flower2,
  Skull,
  Castle,
  Church,
  ShieldCheck,
  Footprints,
  AlertTriangle,
  Eye,
  Trees,
  Moon,
  Flame,
  Lock,
  Crown,
} from 'lucide-react';
import { GameStats } from '../types/game';
import { getLocationNearbyPresence } from '../data/companionEncounters';

interface ExplorationSubMenuModalProps {
  stats: GameStats;
  guardedness: number;
  isHunterPresent: boolean;
  isBloodMoon: boolean;
  initialLocationId?: string | null;
  travelMode?: 'sneak_out' | 'stay_here' | 'switch_location';
  lockedOutsideNpcLabel?: string | null;
  onTravelOnly?: (locationId: string, isEscorted: boolean) => void;
  onExecuteSubAction: (
    locationId: string,
    actionId: string,
    isEscorted: boolean
  ) => void;
  onOpenGarden: () => void;
  onClose: () => void;
}

export function ExplorationSubMenuModal({
  stats,
  guardedness,
  isHunterPresent,
  isBloodMoon,
  initialLocationId = null,
  travelMode = 'sneak_out',
  lockedOutsideNpcLabel = null,
  onTravelOnly,
  onExecuteSubAction,
  onOpenGarden,
  onClose,
}: ExplorationSubMenuModalProps) {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(initialLocationId);
  const [useHunterEscort, setUseHunterEscort] = useState<boolean>(false);

  const canEscort = guardedness <= 50 && isHunterPresent;
  const isSwitchLocation = travelMode === 'switch_location';
  const isErasedEntityActive =
    Math.max(stats.hunterAwareness ?? 0, stats.crowAwareness ?? 0) >= 95;

  const ERASED_ENTITY_REGEX =
    /(Eileen the Crow|ไอลีน|Eileen|Alfred|อัลเฟรด|Valtr|วอลเตอร์|วาลเทอร์|Queen Annalise|Annalise|แอนนาลีส|Lady Maria|มาเรีย|Iosefka|ไอโอเซฟกา|Oedon Chapel Dweller|ผู้ดูแลโบสถ์|Dweller|Arianna|อาเรียนนา|Adella|อเดลลา|Saint Adeline|Adeline|อเดลีน|Ebrietas,\s*Daughter of the Cosmos|Ebrietas|Vicar Amelia|Amelia)/gi;

  const renderEntityText = (text: string | null | undefined): React.ReactNode => {
    if (!text || !isErasedEntityActive) return text;
    const parts = text.split(ERASED_ENTITY_REGEX);
    if (parts.length <= 1) return text;
    return parts.map((part, idx) =>
      idx % 2 === 1 ? (
        <span
          key={idx}
          className="line-through opacity-55 text-rose-300/70 decoration-rose-500"
        >
          {part}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  const locations = [
    {
      id: 'garden',
      title: 'สวนร้างหลังโบสถ์ (Secret Back Courtyard Garden)',
      desc: 'สวนลูเมนร้างเงียบสงัดหลังโบสถ์ ปกคลุมด้วยหมอกขาวและซุ้มหินเก่าแก่ — จุดนัดพบลับของ Bloody Crow เพื่อหลบสายตาการลาดตระเวนของ Alfred',
      risk: 'จุดนัดพบลับ: Bloody Crow',
      riskColor: 'text-emerald-400',
      icon: Flower2,
      subActions: [
        {
          id: 'garden_meet_crow',
          title: '1) เข้าพบอีกาโลหิตแห่งเคนเฮิร์สต์ในซุ้มสวนร้าง (เปิดโหมดสานสัมพันธ์อีกาโลหิต)',
          detail: 'แอบเข้าพบอีกาโลหิตที่ซ่อนตัวในสวนร้างหลังโบสถ์เพื่อหลบเวรยามของ Alfred พร้อม 4 กิจกรรมสานสัมพันธ์ลับ!',
        },
        {
          id: 'garden_rest',
          title: '2) นั่งพักรับลมสงบสติอารมณ์',
          detail: 'นั่งชมหมอกจางๆ และสูดดมกลิ่นหอมของดอกไม้สีขาว ฟื้นฟูสติสัมปชัญญะ (+18 สติ)',
        },
        {
          id: 'garden_find_seeds',
          title: '3) ค้นหาเมล็ดพันธุ์และต้นกล้าดอกไม้',
          detail: 'ค้นหาตามซอกหินเพื่อเก็บเมล็ดดอกลูเมนหรือดอกไม้หายาก นำไปปลูกในแปลง',
        },
        {
          id: 'garden_manage_plots',
          title: '4) ดูแลและรดน้ำแปลงดอกไม้ลับหลังโบสถ์',
          detail: 'เปิดแปลงปลูกดอกไม้เพื่อหว่านเมล็ด รดน้ำ หรือเก็บเกี่ยวดอกไม้ที่โตเต็มที่',
        },
        {
          id: 'garden_pick_flower',
          title: '5) แอบเด็ดดอกไม้กลับไปฝากนักล่า',
          detail: stats.hunterBetrayedChurch
            ? 'เลือกดอกลูเมนสีขาวช่อที่งดงามที่สุด ซ่อนใต้เสื้อคลุมไปมอบให้นักล่าที่โรงฝึกนักล่าร้าง'
            : 'เลือกดอกลูเมนสีขาวช่อที่งดงามที่สุด ซ่อนใต้เสื้อคลุมไปมอบให้นักล่าในห้องขัง',
        },
      ],
    },
    {
      id: 'alleys',
      title: 'ตรอกมืดแห่งยาร์นัม (Dark Yharnam Alleys)',
      desc: 'ถนนหินเปียกชื้นกลางเมืองเก่า พื้นที่สำรวจหาเสบียง สมุนไพร และหลบหลีกทหารยามลาดตระเวนทั่วไป',
      risk: isBloodMoon ? 'อันตรายสูงสุด (คืนจันทร์เลือด)' : 'อันตรายสูง · ยามลาดตระเวน & เสบียง',
      riskColor: 'text-rose-500',
      icon: Skull,
      subActions: [
        {
          id: 'alleys_scavenge',
          title: '1) คุ้ยหาเสบียงขนมปังและยาสมุนไพรตามซากปรักหักพัง',
          detail: 'ค้นหาเศษอาหารและสมุนไพรตามซอกตึกโบราณ ระวังทหารยามและอสูรเร่ร่อนตามตรอก',
        },
        {
          id: 'alleys_eavesdrop',
          title: '2) แอบฟังข่าวสารจากเวรยามและชาวเมือง',
          detail: 'ซุ่มฟังความเคลื่อนไหวของหน่วยลาดตระเวนทั่วไป รับรู้ข่าวสารและเก็บของตกหล่น',
        },
        {
          id: 'alleys_deep_danger',
          title: '3) เดินลึกเข้าไปในตรอกอับชื้นและแหล่งกบดานอสูร',
          detail: 'เสี่ยงชีวิตสำรวจจุดอับชื้น มีโอกาสพบเมล็ดดอกไม้จันทราและลุ้นดรอป Vermin จาก QTE!',
        },
      ],
    },
    {
      id: 'cainhurst',
      title: 'ระเบียงหน้าต่างชั้นบน (Upper Window Balcony)',
      desc: 'ระเบียงหินสูงใต้หอนาฬิกาสำหรับรับลมหนาวและสอดแนมลานพิธี (ปลอดทั้งอีกาโลหิตและไอลีน — อีกาโลหิตย้ายไปสวนร้างหลังโบสถ์แล้ว)',
      risk: 'ปานกลาง · ชมจันทร์ & สอดแนม',
      riskColor: 'text-amber-400',
      icon: Castle,
      subActions: [
        {
          id: 'balcony_gaze_moon',
          title: '1) รับลมหนาวชมจันทราและผ่อนคลายจิตใจ',
          detail: 'ยืนเกาะราวหินมองดูดวงจันทร์และหอนาฬิกาอย่างเงียบสงบ (+10 สติ)',
        },
        {
          id: 'balcony_spy_church',
          title: '2) แอบสอดแนมเวรยามศาสนจักรและเก็บของตกหล่น',
          detail: 'ชะโงกมองลานพิธีและเก็บตราสัญลักษณ์เคนเฮิร์สต์หรือน้ำหอมดอกไม้จันทรา (ไม่ถูกพบตัว · ระแวงศาสนจักร +0)',
        },
        {
          id: 'balcony_meet_knight',
          title: '3) ตรวจดูร่องรอยเดิมของอีกาโลหิตบนระเบียง',
          detail: 'ตรวจดูรอยขนนกและโน้ตสั้นๆ ที่บอกพิกัดจุดนัดพบใหม่ ณ "สวนร้างหลังโบสถ์"',
        },
      ],
    },
    {
      id: 'forbidden_woods',
      title: 'ทางเข้าและด้านในกังหันลมริมป่าต้องห้าม (Forbidden Woods Windmill)',
      desc: 'กังหันลมไม้โบราณและห้องเฟืองไม้กลางป่าต้องห้าม — ศูนย์บัญชาการหลักของ Valtr และสมาพันธ์ The League',
      risk: 'ปานกลาง-สูง · จุดหลัก Valtr',
      riskColor: 'text-emerald-400',
      icon: Trees,
      subActions: [
        {
          id: 'woods_meet_valtr',
          title: '1) ก้าวเข้าด้านในห้องเฟืองไม้กังหันลมเพื่อพบ Valtr (ช่วงบ่าย-พลบค่ำ)',
          detail: 'เหยียบทำลายหนอน Vermin ที่ดรอปจาก QTE หรือแบ่งเลือดหมอในห้องเฟืองไม้แห่งสมาพันธ์ The League',
        },
        {
          id: 'woods_hunt_vermin',
          title: '2) ออกลาดตระเวนล่าอสูรหน้าทางเข้ากังหันลม (QTE ดรอป Vermin)',
          detail: 'เผชิญหน้าอสูรป่าต้องห้ามใต้ตะเกียงกังหันลมเพื่อเก็บหนอนปรสิต Vermin และโอสถฟื้นกำลัง',
        },
        {
          id: 'woods_gather_herbs',
          title: '3) เก็บสมุนไพรสดและผงกระดูกสัตว์อสูรบริเวณทางเข้ากังหันลม',
          detail: 'ค้นหาสมุนไพรห้ามเลือดและปุ๋ยกระดูก (Bone Meal) ตามพุ่มเฟิร์นริมทางเดินกังหันลม',
        },
      ],
    },
    {
      id: 'tomb_of_oedon',
      title: 'ลานหน้าสุสานโอเดียน (Tomb of Oedon)',
      desc: 'ลานหินสุสานท่ามกลางหมอกเงินและหลุมศพโบราณ จุดเฝ้าระวังหลักเพียงแห่งเดียวของ Eileen the Crow',
      risk: 'อันตรายสูง · จุดหลัก Eileen',
      riskColor: 'text-sky-400',
      icon: Moon,
      subActions: [
        {
          id: 'tomb_meet_eileen',
          title: '1) เข้าพบ Eileen the Crow ที่ขั้นบันไดสุสาน (ช่วงพลบค่ำ-รัตติกาล)',
          detail: 'สนทนา ดูแลแผลด้วยสมุนไพร หรือรับฟังเรื่องราวลับของ Hunter of Hunters ตามระดับความเชื่อใจ',
        },
        {
          id: 'tomb_hunt_mad_hunter',
          title: '2) เผชิญหน้านักล่าคลั่งโลหิตกลางลานสุสาน (QTE)',
          detail: 'ทดสอบฝีมือรับมือนักล่าวิปลาสเพื่อชิงผ้าพันแผลลูเมน หินลับอาวุธ และลุ้นดรอปหนอน Vermin',
        },
        {
          id: 'tomb_inspect_graves',
          title: '3) สำรวจหีบเสบียงข้างป้ายหินและพักสงบสติอารมณ์',
          detail: 'ค้นหาชาสมุนไพรอุ่นๆ พร้อมชำระล้างความเหนื่อยล้าและไอคำสาปใต้สายลมยามค่ำคืน',
        },
      ],
    },
    {
      id: 'grand_cathedral',
      title: 'แท่นบูชาลับเขตวิหาร & ระเบียงหิน (Cathedral Ward Altar & Balcony)',
      desc: 'ระเบียงหินมองเห็นกังหันลมป่าต้องห้าม แท่นบูชาสตรี และแท่นบูชาอาจารย์ Logarius — จุดหลักของ Alfred แห่ง Executioners',
      risk: 'ปานกลาง-สูง · จุดหลัก Alfred',
      riskColor: 'text-amber-400',
      icon: Flame,
      subActions: [
        {
          id: 'cathedral_meet_alfred',
          title: '1) เข้าพบ Alfred ที่แท่นบูชาอาจารย์ Logarius / ระเบียงเขตวิหาร',
          detail: 'สนทนาคำสอน Executioners และทำแผลให้ Alfred (ระวัง: หากสนิทกับอีกาโลหิตเกิน 45 เขาจะคลั่ง Gold Ardeo!)',
        },
        {
          id: 'cathedral_pray_altar',
          title: '2) คุกเข่าสวดภาวนาหน้าแท่นบูชาลับสตรีแห่งวิหาร',
          detail: 'จุดเทียนสวดสงบใจใต้รูปสลักสตรีแห่ง Cathedral Ward ฟื้นฟูสติอย่างเงียบเชียบ (+8 สติ · ระแวงศาสนจักร +0)',
        },
        {
          id: 'cathedral_search_vestry',
          title: '3) ยืนสอดแนมและค้นหีบหินบนระเบียงหินเขตวิหาร',
          detail: 'ชมวิวกังหันลมป่าต้องห้ามใต้แสงจันทร์และลอบเก็บขวดเลือดศักดิ์สิทธิ์กับน้ำอมฤตดอกลูเมน',
        },
      ],
    },
    {
      id: 'church_altar',
      title: 'หอวิจัยศาสนจักร (Research Hall)',
      desc: 'หอผู้ป่วยและห้องทดลองลับสีเขียวมืดมน พื้นที่สำรวจกลั่นโอสถ หาสมุนไพร และหลบเวรยามนักบวชศาสนจักรทั่วไป',
      risk: 'อันตรายสูงมาก · ยามศาสนจักร & โอสถ',
      riskColor: 'text-purple-400',
      icon: Church,
      subActions: [
        {
          id: 'church_surrender_blood',
          title: '1) ยอมให้เจาะเลือดปาฏิหาริย์เพื่อแลกกับอาหารและยารักษา',
          detail: 'ยอมสูญเสียเลือดบางส่วนให้นักบวชเวรยาม ได้รับขนมปังและสมุนไพรชั้นดี แต่สติลดลง',
        },
        {
          id: 'church_steal_records',
          title: '2) แอบค้นตู้เก็บเอกสารลับและขวดยาต้องห้าม',
          detail: 'อาศัยจังหวะยามเผลอค้นหาเอกสารลับและวัตถุโบราณ (มีโอกาสพบสะดือทารกศักดิ์สิทธิ์)',
        },
        {
          id: 'church_brew_elixir',
          title: '3) ลอบกลั่น "ยาโลหิตปรุงพิเศษ" จากโต๊ะโอสถ',
          detail: 'สกัดยาโลหิตปรุงพิเศษ (Blood-Herb Elixir) และน้ำอมฤตดอกลูเมนท่ามกลางการตรวจตราของเวรยาม',
        },
        {
          id: 'church_confront_choir',
          title: '4) ลอบสังเกตการประชุมลับของเจ้าหน้าที่ระดับสูง The Choir',
          detail: 'แอบฟังแผนการสร้าง Great One เทียมและระวังการดักจู่โจมชิงโลหิตต้านความคลั่ง!',
        },
      ],
    },
    {
      id: 'cainhurst_throne',
      title: 'ปราสาทเคนเฮิร์สต์ & ห้องบัลลังก์ราชินี (Forsaken Castle Cainhurst)',
      desc: 'ปราสาทหิมะต้องสาปของตระกูล Vilebloods — ประกอบด้วยโถงบันไดคู่ทางเข้า โถงทางเดินยาว และแท่นบัลลังก์คู่ของราชินี Annalise',
      risk:
        stats.crowAffinity >= 45
          ? 'ปลดล็อกแล้ว · Vilebloods & Annalise'
          : `ล็อก (ต้องการอีกาโลหิต ≥ 45 · ปัจจุบัน ${stats.crowAffinity}/45)`,
      riskColor: stats.crowAffinity >= 45 ? 'text-rose-400' : 'text-zinc-500',
      icon: Crown,
      locked: stats.crowAffinity < 45,
      subActions: [
        {
          id: 'cainhurst_explore_entrance',
          title: '1) ก้าวเข้าสู่โถงบันไดคู่ทางเข้าปราสาท (Cainhurst Entrance Hall)',
          detail: 'สำรวจรูปปั้นหินอ่อนและโถงบันไดคู่พรมแดง เก็บตราสัญลักษณ์เคนเฮิร์สต์และลุ้นดรอป Blood Dregs จาก QTE!',
        },
        {
          id: 'cainhurst_walk_hallway',
          title: '2) เดินเลียบโถงทางเดินยาวสู่ห้องราชินี (Cainhurst Royal Hallway)',
          detail: 'เดินผ่านโถงเสาหินและคบเพลิงโบราณเคียงข้างเงาของอีกาโลหิต เสริมความภูมิใจและความลุ่มหลงโลหิต',
        },
        {
          id: 'cainhurst_visit_annalise',
          title: '3) เข้าเฝ้าราชินี Annalise ณ ห้องบัลลังก์คู่ (Queen Annalise Throne Room)',
          detail: 'พูดคุยความรู้ต้องห้าม ถวาย Blood Dregs/ขวดเลือดหมอ เพื่อเข้าภาคี Vilebloods & รับพรโลหิต (ระวังความคลั่ง Alfred!)',
        },
      ],
    },
    {
      id: 'oedon_chapel',
      title: 'โบสถ์โอเดียน (Oedon Chapel)',
      desc: stats.dwellerDeceased
        ? 'โบสถ์โอเดียนที่เงียบเหงาและไร้ผู้ดูแล... กลิ่นกำยานจางหายเหลือเพียงความหนาวเหน็บ'
        : `สถานที่หลบภัยชั่วคราวใต้แสงตะเกียง · ความเชื่อใจผู้ดูแลโบสถ์ (Chapel Trust): ${stats.chapelTrust ?? 0}/100${
            stats.isFugitiveMode ? ' · ⚠️ กำลังหลบหนี (Fugitive Mode)' : ''
          }`,
      risk: stats.isFugitiveMode
        ? '⚠️ ผู้หลบหนี! ระวังศาสนจักรบุกค้น'
        : 'ปลอดภัยชั่วคราว · ใกล้ Cathedral Ward',
      riskColor: stats.isFugitiveMode ? 'text-rose-400' : 'text-amber-300',
      icon: Church,
      subActions: [
        {
          id: 'oedon_talk_dweller',
          title:
            stats.lastChapelChatDayDweller === stats.day
              ? '1) สนทนากับ Oedon Chapel Dweller (พูดคุยแล้ววันนี้ 1/1)'
              : '1) สนทนากับ Oedon Chapel Dweller ข้างโถกำยาน (1/วัน)',
          detail: stats.dwellerDeceased
            ? 'ลุงผู้ดูแลโบสถ์สละชีวิตปกป้องเจ้าไปแล้ว...'
            : stats.lastChapelChatDayDweller === stats.day
            ? 'วันนี้คุณได้พูดคุยกับลุงผู้ดูแลโบสถ์ไปแล้ว (จำกัด 1 ครั้ง/วัน) — กลับมาใหม่ในวันพรุ่งนี้'
            : `พักใจใต้แสงไฟอันอบอุ่น ฟื้นสติ (+2), ความเชื่อใจ (+2) และช่วยลดความสงสัยศาสนจักรเล็กน้อย (0 AP · 1 ครั้ง/วัน)${
                (stats.chapelTrust ?? 0) >= 25 ? ' (ช่วยแอบซ่อนหลังแท่นบูชาได้!)' : ''
              }`,
          locked: !stats.dwellerDeceased && stats.lastChapelChatDayDweller === stats.day,
        },
        ...(!stats.dwellerDeceased
          ? [
              {
                id: 'oedon_gift_dweller',
                title:
                  stats.lastDwellerGiftDay === stats.day
                    ? '2) มอบของฝากให้ผู้ดูแลโบสถ์ (มอบแล้ววันนี้ 1/1)'
                    : '2) มอบของฝากให้ผู้ดูแลโบสถ์ (0 AP · 1/วัน)',
                detail:
                  stats.lastDwellerGiftDay === stats.day
                    ? 'วันนี้ได้มอบของฝากให้ผู้ดูแลโบสถ์แล้ว (จำกัด 1 ครั้ง/วัน) — กลับมาใหม่ในวันพรุ่งนี้'
                    : `มอบเสบียงหรือเวชภัณฑ์เพื่อเพิ่ม Chapel Trust (+2, ปัจจุบัน ${
                        stats.chapelTrust ?? 0
                      }/100) และฟื้นสติ (+2)`,
                locked: stats.lastDwellerGiftDay === stats.day,
              },
            ]
          : []),
        ...(!stats.dwellerDeceased && !stats.isFugitiveMode
          ? [
              {
                id: 'oedon_hide_fugitive',
                title: '3) [ขอแอบซ่อนตัวในโบสถ์โอเดียน ไม่กลับห้องขัง]',
                detail:
                  (stats.chapelTrust ?? 0) >= 60
                    ? 'เข้าสู่ Fugitive Mode: ไม่ต้องกลับห้องขังใต้ดิน แต่ทุกวันความระแวงศาสนจักรจะพุ่งเร็วมาก!'
                    : `ล็อก (ต้องการ Chapel Trust ≥ 60 · ปัจจุบัน ${stats.chapelTrust ?? 0}/60)`,
                locked: (stats.chapelTrust ?? 0) < 60,
              },
            ]
          : []),
        {
          id: 'oedon_sanctuary_talk',
          title: '💬 พูดคุยแลกเปลี่ยนเรื่องราวกับผู้ลี้ภัยในโบสถ์ (0 AP · 1/วัน ต่อคน)',
          detail:
            'นั่งพักผ่อนข้างแสงตะเกียงและโถกำยาน แลกเปลี่ยนเรื่องราวกับ Arianna, ผู้ดูแลโบสถ์ หรือ Sister Adella (จำกัด 1 ครั้ง/วัน ต่อคน · ฟื้นสติ +1 ถึง +2, เพิ่มความสัมพันธ์เล็กน้อย)',
        },
        {
          id: 'oedon_talk_arianna',
          title:
            stats.lastChapelChatDayArianna === stats.day
              ? '4) สนทนาและดูแล Arianna (พูดคุยแล้ววันนี้ 1/1)'
              : '4) สนทนาและดูแล Arianna (อาเรียนน่า) ข้างเก้าอี้ไม้ (0 AP · 1/วัน)',
          detail:
            stats.lastChapelChatDayArianna === stats.day
              ? 'วันนี้คุณได้พูดคุยกับอาเรียนน่าไปแล้ว (จำกัด 1 ครั้ง/วัน) — กลับมาใหม่ในวันพรุ่งนี้'
              : 'พูดคุยสอบถามสารทุกข์สุกดิบและสังเกตอาการของอาเรียนน่า (0 AP · 1 ครั้ง/วัน · +2 มิตรภาพ, +2 สติ)',
          locked: stats.lastChapelChatDayArianna === stats.day,
        },
        {
          id: 'oedon_arianna_blood',
          title: '5) รับ "ขวดโลหิตของอาเรียนน่า (Blood of Arianna)" (เสี่ยงหึงหวง!)',
          detail:
            'สร้างมิตรภาพรับขวดโลหิตหอมกรุ่น (HP +40, สติ +12) — ผลข้างเคียง: เพิ่ม Insight และปลุกแรงหึงหวงทั้งจากนักล่า อีกาโลหิต และแม่ชี Adella!',
        },
        ...(!stats.storyFlags?.adella_eliminated && !stats.storyFlags?.adella_driven_out
          ? [
              {
                id: 'oedon_talk_adella',
                title:
                  stats.lastChapelChatDayAdella === stats.day
                    ? '6) สนทนากับซิสเตอร์อเดลลา (พูดคุยแล้ววันนี้ 1/1)'
                    : '6) สนทนากับซิสเตอร์อเดลลา (Sister Adella) ริมโถงโบสถ์ (0 AP · 1/วัน)',
                detail:
                  stats.lastChapelChatDayAdella === stats.day
                    ? 'วันนี้คุณได้สนทนากับซิสเตอร์อเดลลาไปแล้ว (จำกัด 1 ครั้ง/วัน) — กลับมาใหม่ในวันพรุ่งนี้'
                    : 'สังเกตท่าทีของแม่ชีแห่งศาสนจักร (0 AP · 1 ครั้ง/วัน · +1 สติ) — ระวังสายตาริษยาหากมีกลิ่นเลือดอื่น!',
                locked: stats.lastChapelChatDayAdella === stats.day,
              },
              {
                id: 'oedon_adella_blood',
                title: '7) รับ "ขวดเลือดของ Adella" แม่ชีแห่งศาสนจักร (เสี่ยงหึงหวง!)',
                detail:
                  'ได้ขวดเลือดศักดิ์สิทธิ์ของ Adella (HP +30) และอาจทำให้ทั้งนักล่า อีกาโลหิต และตัว Adella เองเกิดแรงหึงหวง',
              },
            ]
          : []),
        {
          id: 'oedon_trade_apothecary',
          title: '8) โต๊ะแลกเปลี่ยนและปรุงยา (Apothecary - 0 AP)',
          detail: `ใช้ Blood Echoes (คงเหลือ ${stats.bloodEchoes ?? 0}) ซื้อยาและวัตถุดิบปรุงยา ขายของ หรือปรุงโอสถได้ทันที`,
        },
      ],
    },
    {
      id: 'iosefkas_clinic',
      title: 'คลินิกของไอโอเซฟกา (Iosefka\'s Clinic)',
      desc: 'ห้องตรวจเก่าที่มีเตียงผ่าตัดและขวดน้ำเกลือโลหิต — กลิ่นแอลกอฮอล์สะอาดและแสงตะเกียงคอยต้อนรับผู้รอดชีวิตจากคืนแห่งการล่า',
      risk:
        stats.day >= 7 || stats.isBloodMoon
          ? '⚠️ บรรยากาศผิดปกติ · กลิ่นอาย The Choir'
          : 'ปานกลาง · คลินิกรักษาคนไข้',
      riskColor:
        stats.day >= 7 || stats.isBloodMoon
          ? 'text-cyan-300'
          : 'text-emerald-400',
      icon: ShieldCheck,
      subActions: [
        {
          id: 'clinic_meet_iosefka',
          title: '1) เคาะประตูเข้าพบ Iosefka ณ ห้องตรวจ',
          detail: 'พูดคุยกับแพทย์หญิงประจำคลินิกเพื่อรับเวชภัณฑ์หรือสังเกตความผิดปกติภายในห้องตรวจ',
        },
        {
          id: 'clinic_trade_apothecary',
          title: '2) โต๊ะแลกเปลี่ยนและปรุงยา (Apothecary - 0 AP)',
          detail: `ใช้ Blood Echoes (คงเหลือ ${stats.bloodEchoes ?? 0}) ซื้อยาและวัตถุดิบปรุงยา ขายของ หรือปรุงโอสถได้ทันที`,
        },
        {
          id: 'clinic_search_supplies',
          title: '3) ตรวจตู้ยาและโต๊ะเครื่องมือแพทย์',
          detail: 'ค้นหาขวดเลือดศักดิ์สิทธิ์ สมุนไพร และผ้าพันแผลลูเมนที่เหลืออยู่ในคลินิก',
        },
        {
          id: 'clinic_peek_backroom',
          title: '4) แอบส่องห้องทดลองด้านหลังคลินิก',
          detail: 'แง้มประตูไม้ดูห้องลับด้านหลังคลินิก (ระวังการดักซุ่มของเจ้าหน้าที่ The Choir!) — Insight +6, สติ -8',
        },
        {
          id: 'clinic_sneak_upstairs',
          title: isBloodMoon
            ? '5) แอบย่องขึ้นชั้นบนของคลินิก — คืนพระจันทร์สีเลือด [ปลดล็อก CG พิเศษ!]'
            : '5) แอบย่องขึ้นชั้นบนของคลินิก (ห้องผ่าตัดชั้นบน)',
          detail: isBloodMoon
            ? '🌙 คืนพระจันทร์สีเลือดลุกโชนแล้ว! แอบขึ้นบันไดไปยังห้องผ่าตัดชั้นบนเพื่อพบความจริงอันวิปลาสและปลดล็อกภาพ CG "ผู้ถูกเลือกแห่งเบื้องบน"'
            : 'แอบสำรวจบันไดสู่ชั้นบนของคลินิก (ในช่วงปกติยังเงียบสงบ... แต่เมื่อคืนพระจันทร์สีเลือดมาเยือน ความสยองแท้จริงจะเปิดเผยที่นี่)',
          highlightCrimson: isBloodMoon,
        },
      ],
    },
    {
      id: 'astral_clocktower',
      title: 'หอวิจัยและหอนาฬิกาดารา (Research Hall & Astral Clocktower)',
      desc: 'หอนาฬิกายักษ์ที่แสงจันทร์ส่องผ่านหน้าปัดกระจก — พบ Saint Adeline และ Lady Maria ญาติสายเลือดเคนเฮิร์สต์',
      risk: 'สูง · เควสต์ Adeline & Lady Maria',
      riskColor: 'text-sky-300',
      icon: Moon,
      subActions: [
        {
          id: 'clocktower_saint_adeline',
          title: '1) ดูแล Saint Adeline และมอบ Brain Fluid',
          detail: `ตามหาและมอบของเหลวสมองดารา (Brain Fluid ในคลัง: ${stats.inventory.brainFluid || 0}) เพื่อรับความรู้และเศษเสี้ยวแห่งดวงดาว`,
        },
        {
          id: 'clocktower_lady_maria',
          title: '2) เข้าพบ Lady Maria เบื้องหน้าหน้าปัดนาฬิกาดารา',
          detail: 'ญาติสายเลือดเคนเฮิร์สต์จะเตือนสติเรื่องคำสาปโลหิตของ Bloody Crow และช่วยชะล้างคำสาป (-12) พร้อมฟื้นสติ (+10)',
        },
        {
          id: 'clocktower_search_fluid',
          title: '3) ค้นหากล่องยาและ Brain Fluid ในหอวิจัยชั้นบน',
          detail: 'เก็บ Brain Fluid x1 หรือโอสถกล่อมประสาทที่หลงเหลืออยู่ใต้เงาหน้าปัดนาฬิกา',
        },
      ],
    },
    {
      id: 'altar_of_despair',
      title: 'แท่นบูชาแห่งความสิ้นหวัง (Altar of Despair)',
      desc: 'ทางลับใต้ดินศาสนจักรที่ส่องแสงลงมายังร่างของ Ebrietas, Daughter of the Cosmos และเสียงคำรามสะท้อนจากมหาวิหารใหญ่',
      risk:
        (stats.insight ?? 0) >= 45
          ? 'ปลดล็อกแล้ว · Great One & Vicar Amelia'
          : `ล็อก (ต้องการ Insight ≥ 45 · ปัจจุบัน ${stats.insight ?? 0}/45)`,
      riskColor: (stats.insight ?? 0) >= 45 ? 'text-cyan-300' : 'text-zinc-500',
      icon: Eye,
      locked: (stats.insight ?? 0) < 45,
      subActions: [
        {
          id: 'altar_meet_ebrietas',
          title: '1) สบตาและสื่อสารกับ Ebrietas, Daughter of the Cosmos',
          detail: 'เปิดรับความจริงเบื้องหลังดวงดาวและเลือดศักดิ์สิทธิ์ (Insight +8, สติ -12) — หาก ??? ≥ 60 นางจะคุยกับผู้เล่นโดยตรง!',
        },
        {
          id: 'altar_offer_curse',
          title: '2) ถวายร่องรอยคำสาป ณ วงน้ำศักดิ์สิทธิ์หน้าแท่นบูชา',
          detail: 'ให้ดวงดาวชะล้างคำสาปโลหิตอสูรและคำสาปเคนเฮิร์สต์ (ลด Toxic/Crow Curse) พร้อมรับพรจักรวาล',
        },
        {
          id: 'altar_amelia_cathedral',
          title: '3) ตามเสียงสวดกรีดร้องขึ้นสู่มหาวิหารใหญ่ (อีเวนต์ Vicar Amelia)',
          detail:
            stats.churchSuspicion >= 60
              ? '⚠️ ความระแวงศาสนจักร ≥ 60 — Vicar Amelia กำลังกลายร่างเป็นอสูรสีขาวกลางมหาวิหาร!'
              : 'เงี่ยหูฟังความเคลื่อนไหวของ Vicar Amelia กลางมหาวิหารใหญ่ (กลายร่างเต็มขั้นเมื่อความระแวง ≥ 60)',
        },
      ],
    },
  ];

  const currentLocationObj = locations.find((l) => l.id === selectedLocation);

  const handleActionClick = (actionId: string) => {
    if (actionId === 'garden_manage_plots') {
      onOpenGarden();
      return;
    }
    if (selectedLocation) {
      onExecuteSubAction(selectedLocation, actionId, useHunterEscort);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-fadeIn font-serif"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#121214] border border-zinc-800 w-[95vw] max-w-2xl sm:max-w-3xl max-h-[85dvh] sm:max-h-[88dvh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-zinc-200"
      >
        {/* Header */}
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 sm:p-4 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md shrink-0">
          <div className="flex items-center space-x-2 text-rose-500 min-w-0">
            <Footprints className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold tracking-wider truncate">
              {isSwitchLocation
                ? 'เดินทางเปลี่ยนสถานที่ภายนอก (0 AP)'
                : travelMode === 'stay_here'
                ? 'ทำกิจกรรมต่อในสถานที่ปัจจุบัน'
                : 'แอบลอบออกไปข้างนอก (Forbidden Exploration)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสำรวจ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition cursor-pointer shrink-0 -mr-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Erased Entity Warning Banner (awareness >= 95) */}
        {isErasedEntityActive && (
          <div className="px-3 sm:px-6 py-2 bg-black border-b border-rose-600/90 flex items-center space-x-2 text-xs font-mono text-rose-400 tracking-wide shadow-[inset_0_0_16px_rgba(225,29,72,0.28)] shrink-0">
            <span className="inline-block w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold">
              [SYSTEM: ตัวตนอื่นถูกลบออกจากฝันร้ายนี้แล้ว]
            </span>
          </div>
        )}

        {/* Hunter Escort Toggle Banner */}
        <div className="px-3 sm:px-6 py-2 sm:py-3 bg-zinc-950/80 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center space-x-2">
            <ShieldCheck
              className={`w-4 h-4 shrink-0 ${canEscort ? 'text-emerald-400' : 'text-zinc-600'}`}
            />
            <span className={canEscort ? 'text-zinc-200 font-semibold text-[11px] sm:text-xs' : 'text-zinc-500 text-[11px] sm:text-xs'}>
              {canEscort
                ? 'ชวนนักล่าพาแอบออกไปข้างนอก (ความระแวง <= 50 ปลดล็อกแล้ว!)'
                : 'ชวนนักล่าพาแอบออกไป (ต้องมีความระแวง <= 50)'}
            </span>
          </div>

          {canEscort && (
            <label className="flex items-center space-x-1.5 cursor-pointer bg-zinc-900 px-2.5 py-1 rounded border border-zinc-800 hover:border-emerald-700 transition">
              <input
                type="checkbox"
                checked={useHunterEscort}
                onChange={(e) => setUseHunterEscort(e.target.checked)}
                className="accent-emerald-500"
              />
              <span className="text-[11px] sm:text-xs text-emerald-300 font-semibold">
                {useHunterEscort ? 'ให้นักล่าคุ้มกัน (อันตราย 0%) ✓' : 'เปิดให้นักล่าคุ้มกัน'}
              </span>
            </label>
          )}
        </div>

        {/* Blood moon warning if active */}
        {isBloodMoon && (
          <div className="px-3 sm:px-6 py-1.5 sm:py-2 bg-rose-950/60 border-b border-rose-900/60 flex items-center space-x-2 text-xs text-rose-300 font-mono shrink-0">
            <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse shrink-0" />
            <span className="text-[11px] sm:text-xs">คืนพระจันทร์สีเลือดกำลังลุกโชน! อสูรดุร้ายขึ้นเป็นทวีคูณ</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-3 sm:p-6 overflow-y-auto flex-1 min-h-0">
          {!selectedLocation ? (
            /* 1. Location Selection View */
            <div className="space-y-4">
              <p className="text-xs text-zinc-400 text-center font-sans">
                {isSwitchLocation
                  ? 'คุณอยู่ด้านนอกอยู่แล้ว — เลือก "ย้ายมาที่นี่ (0 AP)" เพื่อเดินทางทันทีโดยไม่เสีย AP หรือเลือกเข้าสำรวจกิจกรรม:'
                  : stats.hunterBetrayedChurch
                  ? 'เลือกสถานที่ในเมืองยาร์นัมที่ต้องการลอบออกจากโรงฝึกนักล่าร้างไปสำรวจ (เสี่ยงถูกศาสนจักรไล่ล่า):'
                  : 'เลือกสถานที่นอกห้องขังที่ต้องการแอบลอบออกไปสำรวจ:'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {locations.map((loc) => {
                  const Icon = loc.icon;
                  const nearby = getLocationNearbyPresence(loc.id, stats);
                  const isLocked = Boolean((loc as { locked?: boolean }).locked);
                  return (
                    <div
                      key={loc.id}
                      onClick={() => {
                        if (!isLocked) setSelectedLocation(loc.id);
                      }}
                      className={`p-5 border rounded-lg flex flex-col justify-between transition group ${
                        isLocked
                          ? 'bg-zinc-950/75 border-zinc-800/70 opacity-75 cursor-not-allowed'
                          : 'bg-zinc-900/70 border-zinc-800 hover:border-rose-900/60 cursor-pointer'
                      }`}
                    >
                      <div className="space-y-2">
                        <div
                          className={`flex items-center space-x-2 ${
                            isLocked
                              ? 'text-zinc-400'
                              : 'text-zinc-100 group-hover:text-rose-400'
                          }`}
                        >
                          {isLocked ? (
                            <Lock className="w-5 h-5 text-zinc-500 shrink-0" />
                          ) : (
                            <Icon className="w-5 h-5 text-rose-500 shrink-0" />
                          )}
                          <h3 className="font-semibold text-sm">{renderEntityText(loc.title)}</h3>
                        </div>
                        <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                          {renderEntityText(loc.desc)}
                        </p>
                        {nearby.length > 0 && (
                          <div className="pt-2 border-t border-zinc-800/50 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono tabular-nums">
                            <span className="inline-flex items-center gap-1 text-zinc-500">
                              <Eye className="w-3 h-3 shrink-0" />
                              ผู้ที่อยู่ใกล้เคียง:
                            </span>
                            {nearby.map((entry, idx) => {
                              const isProtectedMainLead =
                                entry.id === 'hunter' ||
                                entry.id === 'crow' ||
                                /Male Hunter|Bloody Crow|นักล่าปริศนา|อีกาโลหิต/i.test(entry.name);
                              const toneClass =
                                entry.status === 'hostile'
                                  ? 'text-rose-400 font-semibold'
                                  : entry.status === 'suspicious'
                                  ? 'text-amber-300'
                                  : entry.status === 'ready'
                                  ? 'text-emerald-300'
                                  : 'text-zinc-400';
                              return (
                                <React.Fragment key={entry.id}>
                                  {idx > 0 && <span className="text-zinc-600">·</span>}
                                  <span
                                    className={
                                      isErasedEntityActive && !isProtectedMainLead
                                        ? 'line-through opacity-55 text-rose-300/70 decoration-rose-500'
                                        : toneClass
                                    }
                                  >
                                    {entry.name} ({entry.note})
                                  </span>
                                </React.Fragment>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-3 text-xs font-mono">
                        <span className={`${loc.riskColor} min-w-0 truncate`}>{renderEntityText(loc.risk)}</span>
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 text-zinc-500 whitespace-nowrap shrink-0">
                            <Lock className="w-3.5 h-3.5" />
                            ยังไม่ปลดล็อก
                          </span>
                        ) : (
                          <div className="flex items-center gap-2 shrink-0">
                            {isSwitchLocation && onTravelOnly && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onTravelOnly(loc.id, useHunterEscort);
                                }}
                                className="px-2.5 py-1 rounded bg-amber-950/75 hover:bg-amber-900/90 border border-amber-700/80 text-amber-200 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap"
                              >
                                ย้ายมาที่นี่ (0 AP)
                              </button>
                            )}
                            <span className="text-rose-400 group-hover:translate-x-1 transition whitespace-nowrap shrink-0">
                              เข้าสำรวจ ▶
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* 2. Sub-Actions Inside Chosen Location */
            <div className="space-y-5">
              <div className="border-b border-zinc-800 pb-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 min-w-0">
                    {currentLocationObj && <currentLocationObj.icon className="w-5 h-5 text-rose-500 shrink-0" />}
                    <h3 className="text-base font-bold text-zinc-100 truncate">
                      {renderEntityText(currentLocationObj?.title)}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isSwitchLocation && onTravelOnly && currentLocationObj && (
                      <button
                        type="button"
                        onClick={() => onTravelOnly(currentLocationObj.id, useHunterEscort)}
                        className="text-xs text-amber-200 hover:text-white px-2.5 py-1 bg-amber-950/70 hover:bg-amber-900/80 rounded border border-amber-700/80 transition cursor-pointer shrink-0"
                      >
                        ย้ายมาที่นี่เลย (0 AP)
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedLocation(null)}
                      className="text-xs text-zinc-400 hover:text-white px-2.5 py-1 bg-zinc-900 rounded border border-zinc-800 transition cursor-pointer shrink-0"
                    >
                      ◀ เลือกสถานที่อื่น
                    </button>
                  </div>
                </div>
                {lockedOutsideNpcLabel && travelMode === 'stay_here' && (
                  <div className="text-[11px] font-mono text-emerald-300/95 bg-emerald-950/35 border border-emerald-800/50 rounded px-2.5 py-1 inline-flex items-center gap-1.5">
                    <span>✦ ล็อกตัวละครในพื้นที่:</span>
                    <span className="font-semibold">{renderEntityText(lockedOutsideNpcLabel)}</span>
                  </div>
                )}
                {currentLocationObj && (() => {
                  const nearby = getLocationNearbyPresence(currentLocationObj.id, stats);
                  if (nearby.length === 0) return null;
                  return (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono tabular-nums text-zinc-400">
                      <span className="inline-flex items-center gap-1 text-zinc-500">
                        <Eye className="w-3 h-3 shrink-0" />
                        ร่องรอยผู้ที่อยู่ใกล้เคียง (ช่วยสูงสุด 45%):
                      </span>
                      {nearby.map((entry, idx) => {
                        const isProtectedMainLead =
                          entry.id === 'hunter' ||
                          entry.id === 'crow' ||
                          /Male Hunter|Bloody Crow|นักล่าปริศนา|อีกาโลหิต/i.test(entry.name);
                        const toneClass =
                          entry.status === 'hostile'
                            ? 'text-rose-400 font-semibold'
                            : entry.status === 'suspicious'
                            ? 'text-amber-300'
                            : entry.status === 'ready'
                            ? 'text-emerald-300'
                            : 'text-zinc-400';
                        return (
                          <React.Fragment key={entry.id}>
                            {idx > 0 && <span className="text-zinc-600">·</span>}
                            <span
                              className={
                                isErasedEntityActive && !isProtectedMainLead
                                  ? 'line-through opacity-55 text-rose-300/70 decoration-rose-500'
                                  : toneClass
                              }
                            >
                              {entry.name} · {entry.note}
                            </span>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-3">
                <p className="text-xs text-zinc-400 font-sans">
                  เลือกกิจกรรมที่คุณต้องการกระทำในสถานที่แห่งนี้:
                </p>

                <div className="grid grid-cols-1 gap-3">
                  {currentLocationObj?.subActions.map((sub) => {
                    const isSubLocked = Boolean((sub as { locked?: boolean }).locked);
                    const isCrimsonSub = Boolean((sub as { highlightCrimson?: boolean }).highlightCrimson);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        disabled={isSubLocked}
                        onClick={() => {
                          if (!isSubLocked) handleActionClick(sub.id);
                        }}
                        className={`w-full text-left p-4 rounded-lg border transition duration-200 flex flex-col space-y-1.5 group ${
                          isSubLocked
                            ? 'bg-zinc-950/60 border-zinc-800/80 opacity-60 cursor-not-allowed'
                            : isCrimsonSub
                            ? 'bg-rose-950/55 hover:bg-rose-900/60 border-rose-700/80 hover:border-rose-500 shadow-[0_0_16px_rgba(190,18,60,0.25)] cursor-pointer'
                            : 'bg-zinc-900/80 hover:bg-[#881337]/30 border-zinc-800 hover:border-rose-900/60 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`font-semibold text-sm ${
                              isSubLocked
                                ? 'text-zinc-400'
                                : isCrimsonSub
                                ? 'text-rose-200 group-hover:text-white'
                                : 'text-zinc-200 group-hover:text-rose-300'
                            }`}
                          >
                            {renderEntityText(sub.title)}
                          </span>
                          {isSubLocked ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500 whitespace-nowrap shrink-0">
                              <Lock className="w-3.5 h-3.5" />
                              ล็อก
                            </span>
                          ) : (
                            <span className="text-rose-500 opacity-0 group-hover:opacity-100 transition whitespace-nowrap shrink-0">
                              ลงมือกระทำ ▶
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                          {renderEntityText(sub.detail)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-zinc-900/80 border-t border-zinc-800 text-center text-xs text-zinc-500 font-mono">
          {stats.hunterBetrayedChurch
            ? 'การลอบออกจากโรงฝึกนักล่าร้างใช้ 2 AP (เสี่ยงถูกศาสนจักรไล่ล่า) · เดินทางไปสถานที่อื่นขณะอยู่ข้างนอกใช้ 0 AP'
            : 'การแอบออกจากห้องขังใช้ 3 AP · เดินทางไปสถานที่อื่นขณะอยู่ข้างนอกใช้ 0 AP (หากชวนนักล่าไปด้วยอันตราย 0%)'}
        </div>
      </div>
    </div>
  );
}
