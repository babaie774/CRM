import { Deal, PipelineStage } from '../entity';
import { DealRequiredField } from '../enum';

import {
  daysIdle,
  daysInStage,
  effectiveProbability,
  isStaleDeal,
  missingRequiredFields,
  weightedValue,
} from './deal-rules.util';

const NOW = new Date('2026-12-14T12:00:00Z');
const DAY = 86_400_000;

const makeDeal = (values: Partial<Deal> = {}): Deal =>
  Object.assign(new Deal(), {
    value: null,
    probability: null,
    expectedCloseDate: null,
    notes: null,
    competitors: [],
    stageEnteredAt: new Date(NOW.getTime() - 5 * DAY),
    lastActivityAt: new Date(NOW.getTime() - 5 * DAY),
    ...values,
  });

const makeStage = (values: Partial<PipelineStage> = {}): PipelineStage =>
  Object.assign(new PipelineStage(), {
    probability: 40,
    staleDays: 3,
    requiredFields: [],
    ...values,
  });

describe('deal rules', () => {
  it('lists the fields a stage needs that the deal lacks (05.09)', () => {
    const stage = makeStage({
      requiredFields: [
        DealRequiredField.VALUE,
        DealRequiredField.EXPECTED_CLOSE_DATE,
        DealRequiredField.COMPETITORS,
      ],
    });
    expect(missingRequiredFields(makeDeal({ value: 1000 }), stage)).toEqual([
      DealRequiredField.EXPECTED_CLOSE_DATE,
      DealRequiredField.COMPETITORS,
    ]);
    expect(
      missingRequiredFields(
        makeDeal({
          value: 1000,
          expectedCloseDate: '2027-01-01',
          competitors: ['X'],
        }),
        stage
      )
    ).toEqual([]);
  });

  it('counts days in stage and idle days from the later of move and activity (05.10)', () => {
    const deal = makeDeal({ lastActivityAt: new Date(NOW.getTime() - DAY) });
    expect(daysInStage(deal, NOW)).toBe(5);
    expect(daysIdle(deal, NOW)).toBe(1);
  });

  it('flags a deal idle for the stage stale days (05.14)', () => {
    expect(isStaleDeal(makeDeal(), makeStage({ staleDays: 3 }), NOW)).toBe(
      true
    );
    expect(
      isStaleDeal(
        makeDeal({ lastActivityAt: NOW }),
        makeStage({ staleDays: 3 }),
        NOW
      )
    ).toBe(false);
    expect(isStaleDeal(makeDeal(), makeStage({ staleDays: null }), NOW)).toBe(
      false
    );
  });

  it('uses the hand-set probability before the stage default (05.07)', () => {
    const stage = makeStage({ probability: 40 });
    expect(effectiveProbability(makeDeal(), stage)).toBe(40);
    expect(effectiveProbability(makeDeal({ probability: 75 }), stage)).toBe(75);
    expect(weightedValue(makeDeal({ value: 8_000_000 }), stage)).toBe(
      3_200_000
    );
  });
});
