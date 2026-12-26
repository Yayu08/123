import type { EndingBuildupChoice, EndingBuildupStep } from './types';
import { ending23 } from './ending23';
import { ending24 } from './ending24';
import { ending25 } from './ending25';
import { ending26 } from './ending26';
import { ending27 } from './ending27';
import { ending28 } from './ending28';
import { ending29 } from './ending29';
import { ending30 } from './ending30';
import { ending32 } from './ending32';

export type { EndingBuildupChoice, EndingBuildupStep };

export const ENDING_BUILDUPS: Record<number, EndingBuildupStep[]> = {
  23: ending23,
  24: ending24,
  25: ending25,
  26: ending26,
  27: ending27,
  28: ending28,
  29: ending29,
  30: ending30,
  32: ending32,
};
