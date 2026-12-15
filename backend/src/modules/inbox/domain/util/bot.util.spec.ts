import { BotField } from '../enum';

import { answerBot } from './bot.util';

const questions = [
  { field: BotField.NAME, prompt: 'name?' },
  { field: BotField.PHONE, prompt: 'phone?' },
];

describe('answerBot', () => {
  it('walks the questions and stops at the end', () => {
    const first = answerBot(questions, 0, {}, ' Sara ');
    expect(first).toEqual({
      step: 1,
      answers: { name: 'Sara' },
      isRetry: false,
      isDone: false,
    });
    const second = answerBot(questions, 1, first.answers, '۰۹۱۲۱۲۳۴۵۶۷');
    expect(second).toMatchObject({ step: 2, isDone: true });
    expect(second.answers.phone).toBe('09121234567');
  });

  it('asks the phone again when it is not a mobile', () => {
    expect(answerBot(questions, 1, {}, '12345')).toMatchObject({
      step: 1,
      isRetry: true,
    });
  });

  it('is done when there are no questions', () => {
    expect(answerBot([], 0, {}, 'hi').isDone).toBe(true);
  });
});
