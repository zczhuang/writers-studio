import type { AppState } from '../types';
import { emptyMemory } from '../services/writerMemory';
import { makeProgressHistory } from './progress';

export const STORAGE_KEY = 'ws_state_v2';
export const DRAFT_PREFIX = 'ws_draft_';
export const CURRENT_VERSION = 4 as const;

/** The coach's default grader, and the lighter model it falls back to if that one is unavailable to the key. */
export const DEFAULT_COACH_MODEL = 'gemini-3.8-flash';
export const FALLBACK_COACH_MODEL = 'gemini-3.1-flash-lite';
/** Earlier built-in defaults. A saved setting still equal to one of these was never a deliberate choice. */
export const RETIRED_DEFAULT_COACH_MODELS: readonly string[] = ['gemini-3.1-flash-lite', 'gemini-2.5-flash'];

export function resolveCoachModel(saved: string | null | undefined): string {
  const model = (saved ?? '').trim();
  return !model || RETIRED_DEFAULT_COACH_MODELS.includes(model) ? DEFAULT_COACH_MODEL : model;
}

export function makeInitialState(): AppState {
  return {
    version: CURRENT_VERSION,
    writer: {
      name: 'Writer',
      xp: 0,
      streak: 0,
      bestStreak: 0,
      graceTokens: 0,
      lastPlayDate: null,
      totalWords: 0,
      totalChallenges: 0,
      maxScore: 0,
      modesPlayed: [],
      achievements: [],
      activeQuests: [],
    },
    earnings: {
      ledger: [],
      lifetimePaid: 0,
      lifetimePending: 0,
    },
    entries: [],
    memory: emptyMemory(),
    craft: { practicedSkills: [], masteredSkills: [] },
    settings: {
      parentPinHash: null,
      parentPinSalt: '',
      geminiApiKey: null,
      geminiModel: DEFAULT_COACH_MODEL,
      dailyCapDollars: 3,
      capBehavior: 'forfeit',
      audienceAge: 12,
    },
    progress: makeProgressHistory(),
    screen: 'home',
    navStack: [],
    currentMode: null,
    currentChallengeId: null,
    lastJudge: null,
    lastEntryId: null,
    revisingEntryId: null,
    parentUnlockedUntil: 0,
    parentGateTarget: null,
  };
}
