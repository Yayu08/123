export const GARDEN_UNLOCK_DAY = 3;
export const CRAFTING_UNLOCK_DAY = 3;
export const EXPLORATION_UNLOCK_DAY = 3;

export function isGardenUnlocked(day: number): boolean {
  return day >= GARDEN_UNLOCK_DAY;
}

export function isCraftingUnlocked(day: number): boolean {
  return day >= CRAFTING_UNLOCK_DAY;
}

export function isExplorationUnlocked(day: number): boolean {
  return day >= EXPLORATION_UNLOCK_DAY;
}

export const EARLY_GAME_LOCK_MESSAGES = {
  garden:
    'แปลงดินริมกำแพงหินยังถูกล็อกกลอนเหล็กไว้... รอจนถึงวันที่ 3 เมื่อเวรยามเบาบางลง',
  crafting:
    'เครื่องกลั่นและเตาต้มโอสถยังถูกผนึกในตู้เหล็กของศาสนจักร (ปลดล็อกวันที่ 3)',
  exploration:
    'เวรยามหน้าทางเดินยังตรวจตราถี่เกินกว่าจะลอบออกไปได้... รอจนถึงวันที่ 3',
} as const;

export const DAY_3_UNLOCK_TOAST =
  'ปลดล็อกวันที่ 3: สวนสมุนไพร, การปรุงยา และทางลับสู่โบสถ์โอเดียน/สวนร้าง';

export const DAY_3_UNLOCK_NARRATIVE =
  '\n\n🔓 [วันที่ 3 · ช่องว่างในความมืด]\nเสียงฝีเท้าเวรยามของศาสนจักรห่างออกไปกว่าสองคืนก่อน แสงจันทร์ลอดช่องหินเผยให้เห็นแปลงสมุนไพรริมกำแพง, โต๊ะกลั่นโอสถที่ถูกปลดกลอน และทางลับสู่โบสถ์โอเดียนกับสวนร้าง (ปลดล็อก: สวนสมุนไพร · การปรุงยา · การแอบลอบออกไปสถานที่ภายนอก)';
