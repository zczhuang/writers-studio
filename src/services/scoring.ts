import type { CoachStep, Tier, JudgeResult, JudgeBreakdown } from '../types';

/** Lowest score that earns each paid tier. Deliberately generous: honest effort should land on a medal. */
export const TIER_FLOORS = { bronze: 40, silver: 55, gold: 70, platinum: 85 } as const;

/** The tier one step above, or null at the top. */
export function nextTierUp(tier: Tier): Exclude<Tier, 'none'> | null {
  switch (tier) {
    case 'none':     return 'bronze';
    case 'bronze':   return 'silver';
    case 'silver':   return 'gold';
    case 'gold':     return 'platinum';
    default:         return null;
  }
}

export function mapScoreToTier(score: number): Tier {
  if (score < TIER_FLOORS.bronze) return 'none';
  if (score < TIER_FLOORS.silver) return 'bronze';
  if (score < TIER_FLOORS.gold) return 'silver';
  if (score < TIER_FLOORS.platinum) return 'gold';
  return 'platinum';
}

export function tierToDollars(tier: Tier): number {
  switch (tier) {
    case 'bronze':   return 0.25;
    case 'silver':   return 0.50;
    case 'gold':     return 1.00;
    case 'platinum': return 2.00;
    case 'none':
    default:         return 0;
  }
}

export function tierLabel(tier: Tier): string {
  return tier === 'none' ? 'Practice' : tier.charAt(0).toUpperCase() + tier.slice(1);
}

export function tierColor(tier: Tier): string {
  switch (tier) {
    case 'bronze':   return 'var(--tier-bronze)';
    case 'silver':   return 'var(--tier-silver)';
    case 'gold':     return 'var(--tier-gold)';
    case 'platinum': return 'var(--tier-platinum)';
    case 'none':
    default:         return 'var(--text-muted)';
  }
}

/** Defensive clamp + normalize for any judge result coming in from outside (Gemini). */
export function normalizeJudge(raw: unknown, source: 'gemini' | 'heuristic'): JudgeResult {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const b = (obj.breakdown && typeof obj.breakdown === 'object' ? obj.breakdown : {}) as Record<string, unknown>;
  const clamp = (n: unknown, lo: number, hi: number): number => {
    const x = typeof n === 'number' && isFinite(n) ? n : 0;
    return Math.max(lo, Math.min(hi, Math.round(x)));
  };

  const breakdown: JudgeBreakdown = {
    vocabulary:  clamp(b.vocabulary,  0, 10),
    imagery:     clamp(b.imagery,     0, 10),
    voice:       clamp(b.voice,       0, 10),
    structure:   clamp(b.structure,   0, 10),
    originality: clamp(b.originality, 0, 10),
  };

  let score = clamp(obj.score, 0, 100);
  // Defensive: if score is 0 but breakdown isn't, recompute from breakdown
  const sum = breakdown.vocabulary + breakdown.imagery + breakdown.voice + breakdown.structure + breakdown.originality;
  if (score === 0 && sum > 0) score = Math.min(100, Math.round(sum * 2));

  const tier = mapScoreToTier(score);

  const arr = (v: unknown): string[] => Array.isArray(v) ? v.filter((s) => typeof s === 'string' && s.trim().length > 0).slice(0, 4) : [];
  const str = (v: unknown): string => (typeof v === 'string' ? v : '');

  const nextSteps = normalizeCoachSteps(obj.nextSteps);
  // Older screens (and the revision panel) read plain-string suggestions, so keep them in step.
  const suggestions = arr(obj.suggestions);

  return {
    score,
    tier,
    breakdown,
    strengths: arr(obj.strengths),
    suggestions: suggestions.length > 0 ? suggestions : nextSteps.map((step) => step.action).slice(0, 4),
    ...(nextSteps.length > 0 ? { nextSteps } : {}),
    celebrate: str(obj.celebrate),
    source,
  };
}

/** Defensive read of the coach's "do this → here is an example" steps (from Gemini, storage, or cloud). */
export function normalizeCoachSteps(raw: unknown): CoachStep[] {
  if (!Array.isArray(raw)) return [];
  const text = (value: unknown, max: number): string => (typeof value === 'string' ? value.trim().slice(0, max) : '');
  const steps: CoachStep[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const source = item as Record<string, unknown>;
    const action = text(source.action, 400);
    if (!action) continue;
    steps.push({ action, before: text(source.before, 400), after: text(source.after, 600) });
    if (steps.length === 4) break;
  }
  return steps;
}
