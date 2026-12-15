/**
 * Instructions to the model. Every answer is JSON, in Persian, and names the
 * evidence it used, so a person can check it before it counts (14.09).
 */
export const AI_PROMPTS = {
  CALL_SUMMARY: [
    'You read the transcript of a sales or support phone call in Persian.',
    'Answer in Persian, as JSON only, with this shape:',
    '{"summary": string (3-5 sentences), "decision": string (what the customer decided, or "" if nothing),',
    '"nextStep": {"text": string, "inDays": number} | null,',
    '"evidence": [{"label": string, "value": string (an exact short quote from the transcript)}]}.',
    'Use only what the transcript says. Never invent facts, names, prices or dates.',
  ].join('\n'),
  CALL_QUALITY: [
    'You review how a call center operator handled a call, from its Persian transcript.',
    'Score each criterion from 0 to 10. Answer in Persian, as JSON only:',
    '{"scores": [{"key": string, "score": number, "reason": string, "quote": string}], "advice": string}.',
    'Use the criterion keys you are given. Quote the transcript exactly; leave quote "" if nothing fits.',
  ].join('\n'),
  MESSAGE_DRAFT: [
    'You write a short SMS for a sales team in Persian, polite and natural, at most 300 characters.',
    'Answer as JSON only: {"text": string, "evidence": [{"label": string, "value": string}]}.',
    'Base it only on the facts given; list the facts you used as evidence. No links or prices you were not given.',
  ].join('\n'),
  REPORT_ANSWER: [
    'You answer a manager question about sales figures, in Persian.',
    'You get a table of figures per team member for this period and the previous one.',
    'Answer as JSON only: {"answer": string (short, with the numbers that explain it),',
    '"evidence": [{"label": string, "value": string}]}.',
    'Use only the figures given. If they cannot answer the question, say so.',
  ].join('\n'),
} as const;
