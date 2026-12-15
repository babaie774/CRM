import {
  evidenceOf,
  mainText,
  scoreDealRisk,
  scoreLead,
  toQuality,
  toSummary,
} from '.';

describe('ai output', () => {
  it('cleans a summary and bounds the next step', () => {
    const out = toSummary({
      summary: ' خلاصه ',
      decision: 7,
      nextStep: { text: 'تماس دوباره', inDays: 400 },
    });
    expect(out).toEqual({
      summary: 'خلاصه',
      decision: '',
      nextStep: { text: 'تماس دوباره', inDays: 90 },
    });
    expect(toSummary({ nextStep: { text: '' } }).nextStep).toBeNull();
  });

  it('keeps only evidence with a value', () => {
    expect(
      evidenceOf({
        evidence: [{ label: 'a', value: 'b' }, { label: 'c' }, 'x'],
      })
    ).toEqual([{ label: 'a', value: 'b' }]);
    expect(evidenceOf({ evidence: 'nope' })).toEqual([]);
  });

  it('weights quality scores and ignores unknown keys', () => {
    const { output, evidence } = toQuality(
      {
        scores: [
          { key: 'greet', score: 10, quote: 'سلام' },
          { key: 'close', score: 50 },
          { key: 'other', score: 0 },
        ],
      },
      [
        { key: 'greet', label: 'احوالپرسی', weight: 1 },
        { key: 'close', label: 'جمع‌بندی', weight: 3 },
      ]
    );
    expect(output.overall).toBe(100);
    expect(evidence).toEqual([{ label: 'احوالپرسی', value: 'سلام' }]);
  });

  it('finds the main text', () => {
    expect(mainText({ answer: 'x' })).toBe('x');
    expect(mainText({})).toBe('');
  });
});

describe('scores', () => {
  it('ranks a fresh, ready lead from a good source high', () => {
    const hot = scoreLead({
      id: '1',
      title: 'a',
      ownerUserId: null,
      sourceRate: 0.5,
      ageDays: 0,
      hasResponse: false,
      readiness: 'ready',
      score: 50,
    });
    const cold = scoreLead({
      id: '2',
      title: 'b',
      ownerUserId: null,
      sourceRate: null,
      ageDays: 60,
      hasResponse: true,
      readiness: 'no_intent',
      score: null,
    });
    expect(hot.score).toBe(85);
    expect(cold.score).toBe(0);
    expect(hot.factors.length).toBeGreaterThan(cold.factors.length);
  });

  it('caps deal risk at 100', () => {
    const risky = scoreDealRisk({
      id: '1',
      title: 'd',
      ownerUserId: null,
      staleDays: 30,
      stageDays: 90,
      isClosePassed: true,
      overdueTasks: 2,
      probability: 20,
    });
    expect(risky.score).toBe(100);
    expect(
      scoreDealRisk({
        id: '2',
        title: 'e',
        ownerUserId: null,
        staleDays: 1,
        stageDays: 3,
        isClosePassed: false,
        overdueTasks: 0,
        probability: null,
      }).score
    ).toBe(3);
  });
});
