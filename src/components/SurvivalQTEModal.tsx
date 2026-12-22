import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Droplet,
  Eye,
  EyeOff,
  FlaskConical,
  Scissors,
  ShieldAlert,
  Stethoscope,
  Swords,
} from 'lucide-react';
import { GameStats, WeaponId } from '../types/game';
import { RiggedWeaponSprite } from './WeaponRigOverlay';
import { audioManager } from './AudioController';
import { getLocationNearbyPresence } from '../data/companionEncounters';

export type DoctorTacticIcon = 'shadow' | 'chemical' | 'cocktail' | 'scalpel' | 'mistake';

export interface QTEOption {
  id: string;
  label: string;
  tacticIcon: DoctorTacticIcon;
}

export type QTEResultTier = 'fast' | 'close' | 'timeout' | 'wrong';

export type QTELocationId =
  | 'alleys'
  | 'church_altar'
  | 'cainhurst'
  | 'cainhurst_entrance'
  | 'cainhurst_hallway'
  | 'cainhurst_throne'
  | 'forbidden_woods'
  | 'tomb_of_oedon'
  | 'grand_cathedral';

export interface QTEChallenge {
  title: string;
  description: string;
  durationMs: number;
  correctOptionId: string;
  options: QTEOption[];
  successText: string;
  closeCallText: string;
  failText: string;
  hpLoss: number;
  grazeHpLoss: number;
  sanityLoss: number;
  locationId: QTELocationId;
  enemyWeapon?: WeaponId;
  doctorTacticLabel: string;
  doctorTacticIcon: DoctorTacticIcon;
  patrolSummary?: string;
  isAlfredArdeoDuel?: boolean;
}

export interface QTESummonOptions {
  canShowWhistle: boolean;
  whistleUsedToday: boolean;
  canAffordWhistle: boolean;
  canShowBell: boolean;
  bellUsedToday: boolean;
  canAffordBell: boolean;
  sameDayClashWarningForWhistle: boolean;
  sameDayClashWarningForBell: boolean;
  onSummonHunter: () => void;
  onSummonCrow: () => void;
}

interface SurvivalQTEModalProps {
  challenge: QTEChallenge;
  onResolve: (tier: QTEResultTier) => void;
  summons?: QTESummonOptions;
}

function renderTacticIcon(kind: DoctorTacticIcon, className = 'w-4 h-4 shrink-0') {
  switch (kind) {
    case 'shadow':
      return <EyeOff className={className} />;
    case 'chemical':
      return <FlaskConical className={className} />;
    case 'cocktail':
      return <Droplet className={className} />;
    case 'scalpel':
      return <Scissors className={className} />;
    default:
      return <ShieldAlert className={className} />;
  }
}

export function createSurvivalQTE(
  locationId: QTELocationId,
  isBloodMoon: boolean,
  stats?: GameStats,
  overrideType: 'normal' | 'alfred_ardeo' | 'alfred_throne_climax' = 'normal'
): QTEChallenge {
  // Exact 6.0 seconds countdown window
  const durationMs = 6000;

  let patrolSummary: string | undefined;
  if (stats) {
    const entries = getLocationNearbyPresence(locationId, stats).filter(
      (e) => e.rescueChance > 0 || e.status === 'hostile'
    );
    if (entries.length > 0) {
      patrolSummary = entries
        .map((e) =>
          e.status === 'hostile'
            ? `${e.name}: ศัตรู (0%)`
            : `${e.name}: โอกาสช่วยอัตโนมัติ ${e.rescueChance}%`
        )
        .join(' · ');
    }
  }

  // Throne Room Climax QTE: Bloody Crow (Chikage) + Doctor vs Gold Ardeo Alfred (Logarius' Wheel)
  if (overrideType === 'alfred_throne_climax') {
    const useChemical = Math.random() > 0.45;
    return {
      title: '🎡 พายุคลั่ง Gold Ardeo ถล่มห้องบัลลังก์คู่เคนเฮิร์สต์!',
      description: useChemical
        ? 'อัลเฟรดฟาด Logarius’ Wheel ใส่บัลลังก์ราชินีจนเลือดสาด! รีบกด [สาดน้ำยาเคมี/ยาสลบใส่ตา] ผ่านช่องมองของหมวก Gold Ardeo เพื่อเปิดช่องให้อีกาโลหิตฟัน Chikage สวน!'
        : 'แรงเหวี่ยง Logarius’ Wheel พุ่งกวาดพรมแดงเข้าใส่คุณและราชินี! รีบกด [หลบฉากเข้าเงามืด] พ้นรัศมีกงล้อเพื่อให้ Chikage ของอีกาโลหิตเข้าปะทะตรงหน้า!',
      durationMs,
      correctOptionId: useChemical ? 'chemical_splash' : 'shadow_evade',
      enemyWeapon: 'logariusWheel',
      doctorTacticLabel: useChemical ? 'น้ำยาเคมีสาดตา' : 'หลบฉากเปิดทางดาบ',
      doctorTacticIcon: useChemical ? 'chemical' : 'shadow',
      patrolSummary,
      isAlfredArdeoDuel: true,
      options: [
        { id: 'shadow_evade', label: 'หลบฉากเข้าเงามืด', tacticIcon: 'shadow' },
        { id: 'chemical_splash', label: 'สาดน้ำยาเคมี/ยาสลบใส่ตา', tacticIcon: 'chemical' },
        { id: 'stand_ground', label: 'พุ่งเข้าขวางตรงๆ ด้วยมือเปล่า', tacticIcon: 'mistake' },
      ],
      successText: useChemical
        ? 'ฟู่!! น้ำยายาสลบแพทย์พุ่งเข้าใส่ช่องตาของหมวก Gold Ardeo จนอัลเฟรดเสียจังหวะ! เสี้ยววินาทีเดียวกัน อีกาโลหิตกระโจนผ่านพรมแดงตวัดดาบ Chikage สีเลือดเข้าฟันปะทะ Logarius’ Wheel ดังสนั่นลั่นโถงบัลลังก์!'
        : 'คุณก้มตัวกลิ้งหลบพ้นแรงลม Logarius’ Wheel ออกมาข้างเสาหินได้ทันท่วงที! เปิดจังหวะให้อีกาโลหิตพุ่งทะยานออกมารับคมกงล้อด้วยดาบ Chikage อาบโลหิตปกป้องคุณและราชินี!',
      closeCallText:
        'คุณเบี่ยงตัวหลบกงล้อเหล็กที่หมุนเฉี่ยวไหล่ไปอย่างหวุดหวิด ก่อนอีกาโลหิตจะพุ่งเข้ามาตวัดดาบ Chikage รับคมกงล้อไว้แทน!',
      failText:
        'ช้าเกินไป! แรงสะท้อนจากกงล้อยักษ์ Logarius’ Wheel กระแทกเข้าใส่คุณกลางโถงบัลลังก์ก่อนอีกาโลหิตจะเข้ามาขวางทัน!',
      hpLoss: isBloodMoon ? 38 : 32,
      grazeHpLoss: isBloodMoon ? 10 : 7,
      sanityLoss: 12,
      locationId,
    };
  }

  // Special Executioner Gold Ardeo Ambush QTE Duel (Unarmed Doctor vs Gold Ardeo Alfred)
  if (overrideType === 'alfred_ardeo') {
    const useChemical = Math.random() > 0.48;
    return {
      title: '🎡 เพชฌฆาต Gold Ardeo อัลเฟรดฟาด Logarius’ Wheel!',
      description: useChemical
        ? 'กงล้อเหล็กเปื้อนเลือดหมุนคำรามพุ่งใส่คุณ! รีบกด [สาดน้ำยาเคมี/ยาสลบใส่ตา] ผ่านช่องมองของหมวกกรวยทองคำให้ทัน!'
        : 'อัลเฟรดสวมหมวกกรวยทองคำเหวี่ยงกงล้อโลการิอุสเข้าฟาด! รีบกด [หลบฉากเข้าเงามืด] พ้นวิถีกงล้อเดี๋ยวนี้!',
      durationMs,
      correctOptionId: useChemical ? 'chemical_splash' : 'shadow_evade',
      enemyWeapon: 'logariusWheel',
      doctorTacticLabel: useChemical ? 'น้ำยาเคมีแพทย์' : 'หลบเข้าเงามืด',
      doctorTacticIcon: useChemical ? 'chemical' : 'shadow',
      patrolSummary,
      isAlfredArdeoDuel: true,
      options: [
        { id: 'shadow_evade', label: 'หลบฉากเข้าเงามืด', tacticIcon: 'shadow' },
        { id: 'chemical_splash', label: 'สาดน้ำยาเคมี/ยาสลบใส่ตา', tacticIcon: 'chemical' },
        { id: 'stand_ground', label: 'กางแขนรับแรงกระแทกตรงๆ', tacticIcon: 'mistake' },
      ],
      successText: useChemical
        ? 'คุณเปิดจุกขวดแล้วสาดน้ำยาเคมีกลั่นใส่ช่องสายตาของหมวก Gold Ardeo อย่างแม่นยำ! ไอระเหยยาสลบทำให้อัลเฟรดเสียหลักจนกงล้อเฉียดข้ามหัวคุณไปโดยไม่เสียเลือดเลย!'
        : 'คุณก้มตัวกลิ้งหลบฉากเข้าเงาเสาหินใต้วิถีหมุนของ Logarius’ Wheel ได้ทันในเสี้ยววินาทีแรก เสียงกงล้อบดกำแพงหินแตกกระจายอยู่ด้านหลังคุณ!',
      closeCallText:
        'คุณเบี่ยงตัวหนีคมกงล้อที่หมุนเฉี่ยวสีข้างไปอย่างหวุดหวิด! แรงลมและสะเก็ดเหล็กเฉือนเสื้อกาวน์เป็นแผลถลอกเล็กน้อย',
      failText:
        'กงล้อยักษ์ Logarius’ Wheel กระแทกเข้าใส่สีข้างเต็มแรงจนคุณกระเด็นไปชนกำแพงหิน บาดเจ็บหนักท่ามกลางเสียงหัวเราะคลั่งของอัลเฟรด!',
      hpLoss: isBloodMoon ? 36 : 30,
      grazeHpLoss: isBloodMoon ? 10 : 7,
      sanityLoss: isBloodMoon ? 12 : 9,
      locationId,
    };
  }

  if (locationId === 'alleys') {
    const modeRoll = Math.random();
    const useCocktail = modeRoll > 0.65;
    const useScalpel = !useCocktail && modeRoll > 0.32;
    const correctId = useCocktail
      ? 'blood_cocktail'
      : useScalpel
      ? 'scalpel_deflect'
      : 'shadow_evade';
    return {
      title: '⚠️ อสูรคลั่งและนักล่าวิปลาสพุ่งโจมตีจากเงามืด!',
      description: useCocktail
        ? 'นักล่าคลั่งเงื้อซอว์คลีฟเวอร์พุ่งเข้าหาคุณกลางตรอก! รีบกด [ปาขวดเลือดล่อความสนใจ (Pungent Blood Cocktail)] เพื่อดึงมันออกไป!'
        : useScalpel
        ? 'เงาร่างเปื้อนเลือดกระโจนข้ามถังไม้ตรงมาที่คอของคุณ! รีบกด [ใช้มีดผ่าตัดเล็กปัดป้องจุดตาย] ให้ทันเวลา!'
        : 'กรงเล็บสีดำกวาดผ่านความมืดในตรอกแคบ! รีบกด [หลบฉากเข้าเงามืด] ให้ทันเวลา!',
      durationMs,
      correctOptionId: correctId,
      enemyWeapon: useCocktail ? 'sawCleaver' : 'repeatingPistol',
      doctorTacticLabel: useCocktail
        ? 'ขวดเลือดล่ออสูร'
        : useScalpel
        ? 'มีดผ่าตัดแพทย์'
        : 'หลบฉากเข้าเงามืด',
      doctorTacticIcon: useCocktail ? 'cocktail' : useScalpel ? 'scalpel' : 'shadow',
      patrolSummary,
      options: [
        { id: 'shadow_evade', label: 'หลบฉากเข้าเงามืด', tacticIcon: 'shadow' },
        {
          id: 'blood_cocktail',
          label: 'ปาขวดเลือดล่อความสนใจ (Pungent Blood Cocktail)',
          tacticIcon: 'cocktail',
        },
        {
          id: 'scalpel_deflect',
          label: 'ใช้มีดผ่าตัดเล็กปัดป้องจุดตาย',
          tacticIcon: 'scalpel',
        },
      ],
      successText: useCocktail
        ? 'เพล้ง! กลิ่นเลือดฉุนจาก Pungent Blood Cocktail ดึงดูดความสนใจของนักล่าคลั่งให้พุ่งไปฟันกำแพงอีกฝั่ง คุณอาศัยจังหวะนี้หลบหนีออกมาได้โดยไร้รอยขีดข่วน!'
        : useScalpel
        ? 'คุณเบี่ยงลำตัวตามหลักกายวิภาคและใช้มีดผ่าตัดเหล็กเล็กปัดข้อมือของศัตรูให้เฉออกไปพ้นจุดตาย ก่อนจะหนีเข้าซอกตึกได้โดยไม่เสียเลือดแม้แต่หยดเดียว!'
        : 'คุณดับลมหายใจและพุ่งตัวหลบฉากเข้าเงามืดหลังแนวกำแพงหินได้ทันในช่วงครึ่งหลอดแรก รอดพ้นอย่างปลอดภัยไร้รอยขีดข่วน!',
      closeCallText:
        'คุณหลบคมกรงเล็บได้ในจังหวะเฉียดฉิว! แม้ปลายเล็บจะเฉี่ยวแขนจนเป็นแผลถลอกเล็กน้อย แต่คุณก็รีบหนีเข้าซอกมืดจนพ้นเงื้อมมืออสูรสำเร็จ!',
      failText: 'เวลาหมดลงก่อนที่คุณจะขยับตัวทัน! อสูรคลั่งพุ่งเข้าขย้ำเต็มแรงจนคุณบาดเจ็บหนักและเสียเลือดมาก!',
      hpLoss: isBloodMoon ? 34 : 28,
      grazeHpLoss: isBloodMoon ? 9 : 6,
      sanityLoss: isBloodMoon ? 10 : 7,
      locationId,
    };
  }

  if (locationId === 'forbidden_woods') {
    const useCocktail = Math.random() > 0.48;
    return {
      title: '⚠️ ชาวป่าคลั่งพิษและงูอสูรพุ่งออกจากหมอกป่าต้องห้าม!',
      description: useCocktail
        ? 'สัตว์ประหลาดหนอนพิษกระโจนมาจากพุ่มไม้ข้างกระท่อม! รีบกด [ปาขวดเลือดล่อความสนใจ (Pungent Blood Cocktail)] หลอกล่อมันไปทางอื่น!'
        : 'ชาวป่าวิปลาสเงื้อมีดฟาดลงมาข้างบันไดไม้ผุ! รีบกด [สาดน้ำยาเคมี/ยาสลบใส่ตา] ทันที!',
      durationMs,
      correctOptionId: useCocktail ? 'blood_cocktail' : 'chemical_splash',
      enemyWeapon: 'sawCleaver',
      doctorTacticLabel: useCocktail ? 'Pungent Blood Cocktail' : 'น้ำยาเคมี/ยาสลบ',
      doctorTacticIcon: useCocktail ? 'cocktail' : 'chemical',
      patrolSummary,
      options: [
        {
          id: 'chemical_splash',
          label: 'สาดน้ำยาเคมี/ยาสลบใส่ตา',
          tacticIcon: 'chemical',
        },
        {
          id: 'blood_cocktail',
          label: 'ปาขวดเลือดล่อความสนใจ (Pungent Blood Cocktail)',
          tacticIcon: 'cocktail',
        },
        { id: 'block_bare', label: 'ยืนกางแขนรับแรงปะทะตรงๆ', tacticIcon: 'mistake' },
      ],
      successText: useCocktail
        ? 'เพล้ง! ขวดเลือด Pungent Blood Cocktail แตกกระจายบนกองฟืน ฝูงอสูรป่ากรูกันเข้าไปรุมทึ้งผิดทิศทาง ปล่อยให้คุณหลบพ้นอันตรายได้อย่างปลอดภัยไร้บาดแผล!'
        : 'น้ำยายาสลบกลั่นเข้มข้นสาดเข้าเต็มหน้าชาวป่าวิปลาสจนมันกรีดร้องเสียหลักล้มกลิ้งตกคูน้ำไปในหมอกหนา คุณรอดพ้นอย่างไร้รอยขีดข่วน!',
      closeCallText:
        'คุณเบี่ยงตัวหลบพ้นคมอาวุธไปอย่างหวุดหวิด แม้กิ่งไม้หนามจะเกี่ยวแขนเป็นรอยถลอกเล็กน้อย',
      failText:
        'ช้าเกินไป! อสูรป่าต้องห้ามพุ่งเข้าฟาดเต็มแรงจนคุณกระเด็นกระแทกผนังกระท่อมไม้ บาดเจ็บหนัก!',
      hpLoss: isBloodMoon ? 33 : 27,
      grazeHpLoss: isBloodMoon ? 8 : 6,
      sanityLoss: isBloodMoon ? 10 : 7,
      locationId,
    };
  }

  if (locationId === 'tomb_of_oedon') {
    const useScalpel = Math.random() > 0.5;
    return {
      title: '⚠️ นักล่าคลั่งโลหิตโผล่กลางลานสุสานโอเดียน!',
      description: useScalpel
        ? 'นักล่าตาแดงก่ำเงื้อคมมีดคู่อาบเลือดพุ่งข้ามป้ายหลุมศพ! รีบกด [ใช้มีดผ่าตัดเล็กปัดป้องจุดตาย] เดี๋ยวนี้!'
        : 'ร่างเปื้อนเลือดฟันกวาดเหนือหลุมศพท่ามกลางหมอกเย็น! รีบกด [หลบฉากเข้าเงามืด] หลังป้ายศิลาทันที!',
      durationMs,
      correctOptionId: useScalpel ? 'scalpel_deflect' : 'shadow_evade',
      enemyWeapon: 'bladesOfMercy',
      doctorTacticLabel: useScalpel ? 'มีดผ่าตัดปัดป้องจุดตาย' : 'หลบฉากเข้าเงามืด',
      doctorTacticIcon: useScalpel ? 'scalpel' : 'shadow',
      patrolSummary,
      options: [
        { id: 'shadow_evade', label: 'หลบฉากเข้าเงามืด', tacticIcon: 'shadow' },
        {
          id: 'scalpel_deflect',
          label: 'ใช้มีดผ่าตัดเล็กปัดป้องจุดตาย',
          tacticIcon: 'scalpel',
        },
        { id: 'block', label: 'ยกมือเปล่าคว้าคมมีดตรงๆ', tacticIcon: 'mistake' },
      ],
      successText: useScalpel
        ? 'กริ๊ก! ด้วยความรู้จุดชีพจรและกล้ามเนื้อ คุณปัดข้อมือนักล่าคลั่งด้วยมีดผ่าตัดเล็กจนคม Blades of Mercy เฉียดผ่านลำคอไป ก่อนผลักอีกฝ่ายล้มลงกับป้ายหินสุสาน!'
        : 'คุณก้มตัวหมอบลงใต้เงามืดของป้ายหินสุสานโอเดียนได้อย่างเงียบกริบ จนนักล่าคลั่งฟันวืดใส่อากาศและพุ่งเลยผ่านไปในหมอก!',
      closeCallText:
        'คุณหมอบหลบหลังป้ายศิลาได้ในวินาทีสุดท้าย ปลายมีดเฉือนชายเสื้อเป็นแผลถลอกเล็กน้อย',
      failText:
        'คมมีดของนักล่าคลั่งฟาดเข้าใส่กลางลานสุสานเต็มแรงจนเลือดสาดกระจายบนพื้นหิน!',
      hpLoss: isBloodMoon ? 34 : 28,
      grazeHpLoss: isBloodMoon ? 9 : 6,
      sanityLoss: isBloodMoon ? 10 : 7,
      locationId,
    };
  }

  if (locationId === 'church_altar' || locationId === 'grand_cathedral') {
    const useChemical = Math.random() > 0.52;
    const isCathedral = locationId === 'grand_cathedral';
    return {
      title: isCathedral
        ? '⚠️ ยามผู้พิทักษ์มหาวิหารเงื้อค้อนศิลา Kirkhammer!'
        : '⚠️ ทหารยามศาสนจักรส่องคบเพลิงเข้ามา!',
      description: useChemical
        ? isCathedral
          ? 'ผู้พิทักษ์แท่นบูชาเหวี่ยง Kirkhammer ลงมาหน้าบันไดวิหาร! รีบกด [สาดน้ำยาเคมี/ยาสลบใส่ตา] เพื่อหยุดมันทันที!'
          : 'ยามศาสนจักรชักดาบเงิน Kirkhammer พุ่งเข้าใส่! รีบกด [สาดน้ำยาเคมี/ยาสลบใส่ตา] ก่อนมันเข้าถึงตัว!'
        : 'แสงเทียนและคบไฟสว่างวาบใกล้เสาหิน! รีบกด [หลบฉากเข้าเงามืด] ก่อนที่พวกมันจะพบคุณ!',
      durationMs,
      correctOptionId: useChemical ? 'chemical_splash' : 'shadow_evade',
      enemyWeapon: 'kirkhammerSword',
      doctorTacticLabel: useChemical ? 'น้ำยาเคมี/ยาสลบแพทย์' : 'หลบฉากเข้าเงามืด',
      doctorTacticIcon: useChemical ? 'chemical' : 'shadow',
      patrolSummary,
      options: [
        { id: 'shadow_evade', label: 'หลบฉากเข้าเงามืด', tacticIcon: 'shadow' },
        {
          id: 'chemical_splash',
          label: 'สาดน้ำยาเคมี/ยาสลบใส่ตา',
          tacticIcon: 'chemical',
        },
        { id: 'counter', label: 'พุ่งเข้าปะทะค้อนศิลาตรงๆ', tacticIcon: 'mistake' },
      ],
      successText: useChemical
        ? 'ฟู่! น้ำยาเคมีและยาสลบแพทย์กระจายคลุมใบหน้าผู้พิทักษ์จนตาพร่ามัว ค้อนศิลาฟาดลงบนพื้นหินข้างๆ ขณะที่คุณรีบถอยฉากออกมาได้อย่างไร้รอยแผล!'
        : 'คุณดับลมหายใจแล้วแนบร่างเข้ากับเงามืดหลังเสาหินใหญ่ได้ทันท่วงที พวกนักบวชเดินผ่านไปโดยไม่ทันสังเกตเห็นและคุณไม่บาดเจ็บเลย!',
      closeCallText:
        'คุณพุ่งตัวซ่อนหลังเสาหินได้หวุดหวิดในวินาทีสุดท้าย! เศษหินบาดฝ่ามือเล็กน้อย แต่พวกนักบวชไม่ทันเห็นตัวคุณ',
      failText: 'ช้าเกินไป! ยามศาสนจักรพุ่งเข้าหวดดาบและค้อนศิลา Kirkhammer ใส่กลางหลังของคุณเต็มแรงจนทรุดลงบาดเจ็บหนัก!',
      hpLoss: isBloodMoon ? 32 : 26,
      grazeHpLoss: isBloodMoon ? 8 : 5,
      sanityLoss: 8,
      locationId,
    };
  }

  if (locationId === 'cainhurst_entrance' || locationId === 'cainhurst_hallway') {
    const isHallway = locationId === 'cainhurst_hallway';
    const useScalpel = Math.random() > 0.48;
    return {
      title: isHallway
        ? '⚠️ อัศวินผีสิงแห่งโถงทางเดินยาวเคนเฮิร์สต์!'
        : '⚠️ วิญญาณขุนนางสตรีในโถงบันไดคู่ปราสาทเคนเฮิร์สต์!',
      description: useScalpel
        ? 'คมดาบไวล์บลัดพุ่งทะลุหมอกหิมะเข้ามาใกล้รูปปั้นหิน! รีบกด [ใช้มีดผ่าตัดเล็กปัดป้องจุดตาย] เพื่อเปิดช่องหนี!'
        : 'แสงเทียนริมเสาหินวูบดับพร้อมเสียงกรีดร้องเย็นเยือก! รีบกด [หลบฉากเข้าเงามืด] ข้างเสาหินเดี๋ยวนี้!',
      durationMs,
      correctOptionId: useScalpel ? 'scalpel_deflect' : 'shadow_evade',
      enemyWeapon: 'chikage',
      doctorTacticLabel: useScalpel ? 'มีดผ่าตัดปัดป้องจุดตาย' : 'หลบฉากเข้าเงามืด',
      doctorTacticIcon: useScalpel ? 'scalpel' : 'shadow',
      patrolSummary,
      options: [
        { id: 'shadow_evade', label: 'หลบฉากเข้าเงามืด', tacticIcon: 'shadow' },
        { id: 'scalpel_deflect', label: 'ใช้มีดผ่าตัดเล็กปัดป้องจุดตาย', tacticIcon: 'scalpel' },
        { id: 'counter', label: 'รับคมดาบด้วยมือเปล่า', tacticIcon: 'mistake' },
      ],
      successText: useScalpel
        ? 'เคร้ง! คุณเบี่ยงข้อมือใช้มีดผ่าตัดปัดคมดาบอัศวินต้องสาปจนเฉียงออกไปกระแทกฐานรูปปั้นหิน แล้วพุ่งตัวขึ้นบันไดพรมแดงไปได้อย่างปลอดภัย!'
        : 'คุณแนบร่างซ่อนเข้ากับเงามืดหลังเสาหินโถงปราสาทได้ทันเวลา วิญญาณอัศวินฟันวืดใส่อากาศหนาวแล้วสลายหายไปในความมืด!',
      closeCallText:
        'คุณเอียงตัวหลบคมดาบโลหิตได้ในวินาทีสุดท้าย ปลายดาบเฉือนชายเสื้อกาวน์เป็นรอยแผลตื้นๆ',
      failText:
        'คมดาบของอัศวินต้องสาปเคนเฮิร์สต์ฟันเข้าที่ไหล่เต็มแรงจนหยดเลือดกระเซ็นบนพรมแดงปราสาท!',
      hpLoss: isBloodMoon ? 32 : 26,
      grazeHpLoss: isBloodMoon ? 8 : 6,
      sanityLoss: 8,
      locationId,
    };
  }

  return {
    title: '⚠️ กับดักดาบโลหิตและกลไกบนระเบียงหิมะ!',
    description:
      'เสียงกลไกลั่นดังกริ๊กใต้ฝ่าเท้า! คมดาบ Chikage กลไกเหวี่ยงพุ่งเข้ามาในระดับคอ รีบกด [หลบฉากเข้าเงามืด] หรือเบี่ยงตัวทันที!',
    durationMs,
    correctOptionId: 'shadow_evade',
    enemyWeapon: 'chikage',
    doctorTacticLabel: 'หลบฉากเข้าเงามืด',
    doctorTacticIcon: 'shadow',
    patrolSummary,
    options: [
      { id: 'shadow_evade', label: 'หลบฉากเข้าเงามืด', tacticIcon: 'shadow' },
      { id: 'scalpel_deflect', label: 'ใช้มีดผ่าตัดเล็กปัดป้องจุดตาย', tacticIcon: 'scalpel' },
      { id: 'counter', label: 'รับคมดาบด้วยมือเปล่า', tacticIcon: 'mistake' },
    ],
    successText:
      'คุณทิ้งตัวก้มต่ำแล้วกลิ้งหลบฉากเข้ามุมมืดของระเบียงหินอย่างว่องไวในครึ่งเวลาแรก ใบมีดกับดักเฉียดผ่านศีรษะไปโดยคุณไร้รอยแผล!',
    closeCallText:
      'คุณเบี่ยงร่างหลบได้ในจังหวะเฉียดฉิว! คมมีดเงินเฉี่ยวหัวไหล่เป็นแผลตื้นๆ ก่อนที่คุณจะกระโดดไปซ่อนตัวหลังเสาระเบียงได้สำเร็จ',
    failText: 'หลบไม่ทัน! ใบมีดกับดักฟันเฉือนเข้าที่แขนและสีข้างอย่างจังจนคุณบาดเจ็บสาหัส!',
    hpLoss: isBloodMoon ? 30 : 25,
    grazeHpLoss: isBloodMoon ? 8 : 6,
    sanityLoss: 7,
    locationId,
  };
}

interface OptionShortcut {
  keys: string[];
  badge: string;
}

function assignOptionShortcuts(options: QTEOption[]): OptionShortcut[] {
  const usedKeys = new Set<string>();
  const result: Array<OptionShortcut | null> = options.map(() => null);

  // 1. Reserve R / Space for Scalpel Parry
  options.forEach((opt, idx) => {
    if (opt.tacticIcon === 'scalpel' && !usedKeys.has('r') && !usedKeys.has(' ')) {
      usedKeys.add('r');
      usedKeys.add(' ');
      result[idx] = { keys: ['r', ' '], badge: 'R / Space' };
    }
  });

  // 2. Reserve [1] for Blood Cocktail (distraction bottle)
  options.forEach((opt, idx) => {
    if (!result[idx] && opt.tacticIcon === 'cocktail' && !usedKeys.has('1')) {
      usedKeys.add('1');
      result[idx] = { keys: ['1'], badge: '1' };
    }
  });

  // 3. Assign Chemical Splash to [1] if free, otherwise [C]
  options.forEach((opt, idx) => {
    if (!result[idx] && opt.tacticIcon === 'chemical') {
      if (!usedKeys.has('1')) {
        usedKeys.add('1');
        result[idx] = { keys: ['1'], badge: '1' };
      } else if (!usedKeys.has('c')) {
        usedKeys.add('c');
        result[idx] = { keys: ['c'], badge: 'C' };
      }
    }
  });

  // 4. Assign Shadow Evade to [2] if free, otherwise [E]
  options.forEach((opt, idx) => {
    if (!result[idx] && opt.tacticIcon === 'shadow') {
      if (!usedKeys.has('2')) {
        usedKeys.add('2');
        result[idx] = { keys: ['2'], badge: '2' };
      } else if (!usedKeys.has('e')) {
        usedKeys.add('e');
        result[idx] = { keys: ['e'], badge: 'E' };
      }
    }
  });

  // 5. Assign remaining options from fallback pool (keeping [4] and [5] strictly for summons)
  const fallbackPool = ['3', 'e', 'c', 'q'];
  return options.map((_, idx) => {
    const existing = result[idx];
    if (existing) return existing;
    const key = fallbackPool.find((k) => !usedKeys.has(k)) || '';
    if (key) usedKeys.add(key);
    return {
      keys: key ? [key] : [],
      badge: key ? key.toUpperCase() : '',
    };
  });
}

export function SurvivalQTEModal({ challenge, onResolve, summons }: SurvivalQTEModalProps) {
  const [remainingMs, setRemainingMs] = useState(challenge.durationMs);
  const remainingRef = useRef(challenge.durationMs);
  const resolvedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const optionShortcuts = React.useMemo(
    () => assignOptionShortcuts(challenge.options),
    [challenge.options]
  );

  const stopQteTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    const start = Date.now();
    timerRef.current = window.setInterval(() => {
      if (resolvedRef.current) {
        stopQteTimer();
        return;
      }
      const elapsed = Date.now() - start;
      const left = Math.max(0, challenge.durationMs - elapsed);
      remainingRef.current = left;
      setRemainingMs(left);
      if (left <= 0 && !resolvedRef.current) {
        resolvedRef.current = true;
        stopQteTimer();
        onResolve('timeout');
      }
    }, 35);

    return () => stopQteTimer();
  }, [challenge.durationMs, onResolve]);

  const handlePick = (opt: QTEOption) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    stopQteTimer();
    if (opt.tacticIcon === 'scalpel') {
      audioManager.playSwordClash();
    } else {
      audioManager.playClick();
    }
    if (opt.id !== challenge.correctOptionId) {
      onResolve('wrong');
      return;
    }
    const isFirstHalf = remainingRef.current >= challenge.durationMs * 0.5;
    onResolve(isFirstHalf ? 'fast' : 'close');
  };

  const handleSummonHunter = () => {
    if (
      !summons ||
      !summons.canShowWhistle ||
      summons.whistleUsedToday ||
      !summons.canAffordWhistle ||
      resolvedRef.current
    ) {
      return;
    }
    resolvedRef.current = true;
    stopQteTimer();
    audioManager.playBell();
    summons.onSummonHunter();
  };

  const handleSummonCrow = () => {
    if (
      !summons ||
      !summons.canShowBell ||
      summons.bellUsedToday ||
      !summons.canAffordBell ||
      resolvedRef.current
    ) {
      return;
    }
    resolvedRef.current = true;
    stopQteTimer();
    audioManager.playBell();
    summons.onSummonCrow();
  };

  const resolveShortcutKey = (e: KeyboardEvent): string | null => {
    switch (e.code) {
      case 'KeyR':
        return 'r';
      case 'Space':
        return ' ';
      case 'KeyC':
        return 'c';
      case 'KeyE':
        return 'e';
      case 'KeyQ':
        return 'q';
      case 'Digit1':
      case 'Numpad1':
        return '1';
      case 'Digit2':
      case 'Numpad2':
        return '2';
      case 'Digit3':
      case 'Numpad3':
        return '3';
      case 'Digit4':
      case 'Numpad4':
        return '4';
      case 'Digit5':
      case 'Numpad5':
        return '5';
      default:
        break;
    }

    const rawKey = e.key.toLowerCase();
    switch (rawKey) {
      case 'r':
      case 'พ':
        return 'r';
      case ' ':
        return ' ';
      case 'c':
      case 'แ':
        return 'c';
      case 'e':
      case 'ำ':
        return 'e';
      case 'q':
      case 'ๆ':
        return 'q';
      case '1':
      case 'ๅ':
        return '1';
      case '2':
      case '/':
        return '2';
      case '3':
      case '-':
        return '3';
      case '4':
      case 'ภ':
        return '4';
      case '5':
      case 'ถ':
        return '5';
      default:
        return null;
    }
  };

  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (e: KeyboardEvent) => {
    if (resolvedRef.current || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable)
    ) {
      return;
    }

    const pressed = resolveShortcutKey(e);
    if (!pressed) return;

    if (pressed === '4') {
      if (summons?.canShowWhistle && !summons.whistleUsedToday && summons.canAffordWhistle) {
        e.preventDefault();
        handleSummonHunter();
      }
      return;
    }

    if (pressed === '5') {
      if (summons?.canShowBell && !summons.bellUsedToday && summons.canAffordBell) {
        e.preventDefault();
        handleSummonCrow();
      }
      return;
    }

    const matchedIdx = optionShortcuts.findIndex((sc) => sc.keys.includes(pressed));
    if (matchedIdx !== -1) {
      e.preventDefault();
      handlePick(challenge.options[matchedIdx]);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => keyHandlerRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pct = Math.max(0, Math.min(100, (remainingMs / challenge.durationMs) * 100));
  const isFirstHalf = pct >= 50;
  const secondsLeft = (remainingMs / 1000).toFixed(1);

  return (
    <div className="fixed inset-0 z-[70] bg-black/82 backdrop-blur-sm flex items-center justify-center p-4 font-serif">
      <div className="max-w-md w-full bg-[#160a0d] border-2 border-rose-500 rounded-lg shadow-[0_0_50px_rgba(225,29,72,0.55)] p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-rose-400">
            <AlertTriangle className="w-6 h-6 shrink-0 animate-pulse" />
            <h2 className="text-base sm:text-lg font-bold text-rose-100">
              {challenge.title}
            </h2>
          </div>
          <span className="shrink-0 font-mono text-sm font-bold px-2 py-0.5 bg-rose-950 border border-rose-500 text-rose-200 rounded tabular-nums">
            {secondsLeft}s
          </span>
        </div>

        {/* Unarmed Doctor Skill vs Enemy Hunter Weapon Banner */}
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-black/75 border border-rose-900/70 rounded-lg overflow-hidden">
          <div className="flex flex-col items-center justify-center min-w-[104px]">
            <span className="text-[9px] font-mono uppercase tracking-wider text-emerald-300 mb-1">
              ทักษะหมอ (ไร้อาวุธ)
            </span>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-emerald-950/50 border border-emerald-700/60 flex items-center justify-center text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.22)]">
              {challenge.doctorTacticIcon ? (
                renderTacticIcon(challenge.doctorTacticIcon, 'w-6 h-6 sm:w-7 sm:h-7')
              ) : (
                <Stethoscope className="w-6 h-6" />
              )}
            </div>
            <span className="mt-1 text-[10px] font-mono text-emerald-200/90 text-center">
              {challenge.doctorTacticLabel}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center text-center px-1">
            <Swords className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="text-[9px] font-mono text-rose-300 mt-0.5">EVADE</span>
          </div>

          <div className="flex flex-col items-center min-w-[104px]">
            <span className="text-[9px] font-mono uppercase tracking-wider text-rose-300 mb-0.5">
              {challenge.isAlfredArdeoDuel ? 'อาวุธอัลเฟรด' : 'อาวุธศัตรู'}
            </span>
            <RiggedWeaponSprite
              weaponId={challenge.enemyWeapon || 'sawCleaver'}
              side="right"
              sizeClass="w-14 h-14 sm:w-16 sm:h-16"
            />
          </div>
        </div>

        {challenge.patrolSummary && (
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-amber-200/90 tabular-nums border-t border-b border-rose-950/80 py-1.5">
            <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{challenge.patrolSummary}</span>
          </div>
        )}

        <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
          {challenge.description}
        </p>

        {/* Countdown Progress Bar with 50% Fast-vs-Graze Threshold */}
        <div className="space-y-1">
          <div className="relative w-full h-3.5 bg-zinc-900 border border-rose-900/80 rounded-full overflow-hidden">
            <div
              className={`h-full transition-[width] duration-75 ${
                isFirstHalf
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-300'
                  : 'bg-gradient-to-r from-rose-700 via-rose-500 to-amber-400'
              }`}
              style={{ width: `${pct}%` }}
            />
            <div
              className="absolute inset-y-0 left-1/2 w-0.5 bg-white/80 pointer-events-none"
              title="เส้นแบ่งครึ่งหลอด"
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className={isFirstHalf ? 'text-emerald-300 font-bold' : 'text-zinc-500'}>
              ครึ่งแรก (ไว): หลบพ้น 0 ดาเมจ
            </span>
            <span className={!isFirstHalf ? 'text-amber-300 font-bold' : 'text-zinc-500'}>
              ครึ่งท้าย (เฉียดฉิว): โดนเฉี่ยวเล็กน้อย
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 pt-1">
          {challenge.options.map((opt, idx) => {
            const isTarget = opt.id === challenge.correctOptionId;
            const shortcut = optionShortcuts[idx];
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt)}
                className={`w-full min-h-[44px] px-3 sm:px-4 py-2 rounded border text-sm font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                  isTarget
                    ? 'bg-rose-900/90 hover:bg-rose-700 border-amber-300 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.4)] animate-pulse'
                    : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-700 text-zinc-300'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {renderTacticIcon(opt.tacticIcon, 'w-4 h-4 shrink-0')}
                  <span className="text-left leading-snug">{opt.label}</span>
                </span>
                {shortcut?.badge && (
                  <kbd
                    className={`shrink-0 px-1.5 py-0.5 rounded font-mono text-[10px] font-bold border ${
                      isTarget
                        ? 'bg-amber-950/90 border-amber-300/80 text-amber-200'
                        : 'bg-zinc-900 border-zinc-600 text-zinc-300'
                    }`}
                  >
                    [{shortcut.badge}]
                  </kbd>
                )}
              </button>
            );
          })}
        </div>

        {summons &&
          ((summons.canShowWhistle && !summons.whistleUsedToday) ||
            (summons.canShowBell && !summons.bellUsedToday)) && (
            <div className="border-t border-rose-950/90 pt-3 space-y-2">
              <div className="text-[11px] font-mono text-zinc-400 text-center">
                เรียกตัวช่วยฉุกเฉิน (ใช้ได้วันละ 1 ครั้ง)
              </div>
              <div className="grid grid-cols-1 gap-2">
                {summons.canShowWhistle && !summons.whistleUsedToday && (
                  <button
                    type="button"
                    disabled={!summons.canAffordWhistle}
                    onClick={handleSummonHunter}
                    className={`w-full min-h-[44px] px-3 py-2 rounded border text-xs sm:text-sm font-bold flex flex-col items-center justify-center transition ${
                      !summons.canAffordWhistle
                        ? 'bg-zinc-950/60 border-zinc-800 text-zinc-500 cursor-not-allowed'
                        : 'bg-sky-950/85 hover:bg-sky-900 border-sky-500/80 text-sky-100 cursor-pointer shadow-[0_0_12px_rgba(56,189,248,0.28)]'
                    }`}
                  >
                    <span className="w-full flex items-center justify-between gap-2">
                      <span className="text-left">
                        {!summons.canAffordWhistle
                          ? '[เป่านกหวีดเงิน เรียก Male Hunter (-1 AP)] (AP ไม่พอ)'
                          : '[เป่านกหวีดเงิน เรียก Male Hunter (-1 AP)]'}
                      </span>
                      <kbd
                        className={`shrink-0 px-1.5 py-0.5 rounded font-mono text-[10px] font-bold border ${
                          !summons.canAffordWhistle
                            ? 'bg-zinc-900 border-zinc-700 text-zinc-500'
                            : 'bg-sky-950 border-sky-400/80 text-sky-200'
                        }`}
                      >
                        [4]
                      </kbd>
                    </span>
                    {summons.sameDayClashWarningForWhistle && (
                      <span className="text-[10px] font-mono text-amber-300 mt-0.5">
                        ⚠️ วันนี้เรียกอีกาไปแล้ว — เรียกซ้ำจะเกิดการปะทะหึงหวง!
                      </span>
                    )}
                  </button>
                )}

                {summons.canShowBell && !summons.bellUsedToday && (
                  <button
                    type="button"
                    disabled={!summons.canAffordBell}
                    onClick={handleSummonCrow}
                    className={`w-full min-h-[44px] px-3 py-2 rounded border text-xs sm:text-sm font-bold flex flex-col items-center justify-center transition ${
                      !summons.canAffordBell
                        ? 'bg-zinc-950/60 border-zinc-800 text-zinc-500 cursor-not-allowed'
                        : 'bg-purple-950/85 hover:bg-purple-900 border-purple-500/80 text-purple-100 cursor-pointer shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                    }`}
                  >
                    <span className="w-full flex items-center justify-between gap-2">
                      <span className="text-left">
                        {!summons.canAffordBell
                          ? '[สั่นกระดิ่งอาฆาต เรียก Bloody Crow (-15 HP)] (HP ไม่พอ)'
                          : '[สั่นกระดิ่งอาฆาต เรียก Bloody Crow (-15 HP)]'}
                      </span>
                      <kbd
                        className={`shrink-0 px-1.5 py-0.5 rounded font-mono text-[10px] font-bold border ${
                          !summons.canAffordBell
                            ? 'bg-zinc-900 border-zinc-700 text-zinc-500'
                            : 'bg-purple-950 border-purple-400/80 text-purple-200'
                        }`}
                      >
                        [5]
                      </kbd>
                    </span>
                    {summons.sameDayClashWarningForBell && (
                      <span className="text-[10px] font-mono text-amber-300 mt-0.5">
                        ⚠️ วันนี้เรียกนักล่าไปแล้ว — เรียกซ้ำจะเกิดการปะทะหึงหวง!
                      </span>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

        <p className="hidden sm:block text-center text-[10px] font-mono text-zinc-400/90 pt-0.5">
          รองรับคีย์ลัดแป้นพิมพ์: กดปุ่มตามป้าย [R / Space], [1], [2], [3], [4], [5] หรือคลิกเมาส์ได้ทันที
        </p>
      </div>
    </div>
  );
}
