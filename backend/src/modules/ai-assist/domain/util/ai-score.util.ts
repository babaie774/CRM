import { AI_MESSAGES as M } from '../constant/ai-messages.constants';
import type { Evidence, ScoredItem } from '../interface/ai.types';

const PERCENT = 100;
const SOURCE_WEIGHT = 40;
const FRESH_DAYS = 14;
const FRESH_WEIGHT = 20;
const NO_RESPONSE_BONUS = 10;
const SCORE_WEIGHT = 0.2;
const READINESS_POINTS: Record<string, number> = {
  ready: 25,
  comparing: 15,
  needs_info: 8,
  no_intent: -20,
};

export interface LeadScoreRow {
  id: string;
  title: string;
  ownerUserId: string | null;
  /** Won share of closed leads from the same source, 0..1; null when unknown. */
  sourceRate: number | null;
  ageDays: number;
  hasResponse: boolean;
  readiness: string | null;
  score: number | null;
}

export interface DealRiskRow {
  id: string;
  title: string;
  ownerUserId: string | null;
  staleDays: number;
  stageDays: number;
  isClosePassed: boolean;
  overdueTasks: number;
  probability: number | null;
}

const fact = (label: string, value: number | string): Evidence => ({
  label,
  value: String(value),
});

const bounded = (value: number) =>
  Math.round(Math.min(PERCENT, Math.max(0, value)));

/** Leads most likely to buy first, with the reasons (14.05). */
export const scoreLead = (row: LeadScoreRow): ScoredItem => {
  const factors: Evidence[] = [fact(M.F_AGE, row.ageDays)];
  let score =
    Math.max(0, FRESH_DAYS - row.ageDays) * (FRESH_WEIGHT / FRESH_DAYS);
  if (row.sourceRate !== null) {
    score += row.sourceRate * SOURCE_WEIGHT;
    factors.push(
      fact(M.F_SOURCE_RATE, `${Math.round(row.sourceRate * PERCENT)}%`)
    );
  }
  if (row.readiness && row.readiness in READINESS_POINTS) {
    score += READINESS_POINTS[row.readiness];
    factors.push(fact(M.F_READINESS, row.readiness));
  }
  if (!row.hasResponse) {
    score += NO_RESPONSE_BONUS;
    factors.push(fact(M.F_NO_RESPONSE, '—'));
  }
  if (row.score !== null) {
    score += row.score * SCORE_WEIGHT;
    factors.push(fact(M.F_SCORE, row.score));
  }
  return {
    id: row.id,
    title: row.title,
    ownerUserId: row.ownerUserId,
    score: bounded(score),
    factors,
  };
};

const STALE_POINTS = 3;
const CLOSE_PASSED_POINTS = 25;
const OVERDUE_POINTS = 10;
const STAGE_GRACE_DAYS = 30;
const PROBABILITY_WEIGHT = 0.2;

/** Open deals most likely to be lost, with the reasons (14.06). */
export const scoreDealRisk = (row: DealRiskRow): ScoredItem => {
  const factors: Evidence[] = [fact(M.F_STALE, row.staleDays)];
  let risk = row.staleDays * STALE_POINTS;
  if (row.isClosePassed) {
    risk += CLOSE_PASSED_POINTS;
    factors.push(fact(M.F_CLOSE_PASSED, '—'));
  }
  if (row.overdueTasks > 0) {
    risk += row.overdueTasks * OVERDUE_POINTS;
    factors.push(fact(M.F_OVERDUE_TASKS, row.overdueTasks));
  }
  if (row.stageDays > STAGE_GRACE_DAYS) {
    risk += row.stageDays - STAGE_GRACE_DAYS;
    factors.push(fact(M.F_STAGE_AGE, row.stageDays));
  }
  if (row.probability !== null) {
    risk += (PERCENT - row.probability) * PROBABILITY_WEIGHT;
    factors.push(fact(M.F_PROBABILITY, `${row.probability}%`));
  }
  return {
    id: row.id,
    title: row.title,
    ownerUserId: row.ownerUserId,
    score: bounded(risk),
    factors,
  };
};
