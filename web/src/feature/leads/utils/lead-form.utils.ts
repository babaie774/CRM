import type { Lead, LeadReadiness, LeadTimeframe } from '../hooks/types';
import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

export interface LeadEditValues {
  topic: string;
  city: string;
  need: string;
  budgetTomans: string;
  timeframe: LeadTimeframe | '';
  readiness: LeadReadiness | '';
  manualScore: string;
  objections: string;
  quality: Lead['quality'];
}

export const toEditValues = (lead: Lead): LeadEditValues => ({
  topic: lead.topic ?? '',
  city: lead.city ?? '',
  need: lead.need ?? '',
  budgetTomans: lead.budget === null ? '' : String(rialsToTomans(lead.budget)),
  timeframe: lead.timeframe ?? '',
  readiness: lead.readiness ?? '',
  manualScore: lead.manualScore === null ? '' : String(lead.manualScore),
  objections: lead.objections.join('\n'),
  quality: lead.quality,
});

const numberOrNull = (value: string): number | null =>
  value.trim() === '' ? null : Number(value);

export const fromEditValues = (values: LeadEditValues) => {
  const budget = numberOrNull(values.budgetTomans);
  return {
    topic: values.topic.trim(),
    city: values.city.trim(),
    need: values.need.trim(),
    budget: budget === null ? null : tomansToRials(budget),
    timeframe: values.timeframe || null,
    readiness: values.readiness || null,
    manualScore: numberOrNull(values.manualScore),
    objections: values.objections
      .split('\n')
      .map(item => item.trim())
      .filter(Boolean),
    quality: values.quality,
  };
};
