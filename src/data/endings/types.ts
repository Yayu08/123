import { LocationType } from '../../types/game';

export interface EndingBuildupChoice {
  text: string;
  reactionSpeaker?: string;
  reactionText?: string;
  sfx?: 'heartbeat' | 'bell' | 'whisper' | 'glitch';
  crimson?: boolean;
  hallucination?: boolean;
  flash?: boolean;
}

export interface EndingBuildupStep {
  speaker: string;
  text: string;
  eventTag: string;
  nextButtonText: string;
  location?: LocationType;
  sfx?: 'heartbeat' | 'bell' | 'whisper' | 'glitch';
  crimson?: boolean;
  hallucination?: boolean;
  flash?: boolean;
  choices?: EndingBuildupChoice[];
}
