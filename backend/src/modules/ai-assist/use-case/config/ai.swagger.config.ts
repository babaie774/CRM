import {
  badRequestResponse,
  conflictResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const STAFF =
  'Marketing add-on; staff. Agents reach only their own calls, leads, deals and outputs.';
const MANAGERS = 'Marketing add-on; OWNER and MANAGER.';
const MODEL =
  'Calls the business’s OpenAI-style API; the output is a draft with evidence until a person reviews it.';
const BAD = badRequestResponse('Input invalid, AI off, or the model failed.');
const CALL_404 = notFoundResponse('Call not found.');
const INSIGHT_404 = notFoundResponse('Output not found.');

const staff = (title: string, text: string, ok: string, extra = [BAD]) =>
  describeEndpoint(title, `${STAFF} ${text}`, [okResponse(ok), ...extra]);

export const getAiSettingsEndpoint = () =>
  describeEndpoint(
    'AI settings',
    `${MANAGERS} The API key is never returned.`,
    [okResponse('Settings.')]
  );
export const saveAiSettingsEndpoint = () =>
  describeEndpoint(
    'Save AI settings',
    `${MANAGERS} Base URL, key, chat and transcription models, call quality criteria.`,
    [okResponse('Settings.'), BAD]
  );
export const callInsightsEndpoint = () =>
  staff('AI outputs of a call', 'Newest first.', 'Outputs.', [CALL_404]);
export const transcribeCallEndpoint = () =>
  staff(
    'Transcribe a call',
    `${MODEL} Needs a recording (14.01).`,
    'Transcript.',
    [BAD, CALL_404]
  );
export const summarizeCallEndpoint = () =>
  staff(
    'Summarise a call',
    `${MODEL} Uses the newest transcript, edited if a person corrected it (14.02, 14.03).`,
    'Summary, decision and next step.',
    [BAD, CALL_404]
  );
export const reviewCallEndpoint = () =>
  staff(
    'Score call quality',
    `${MODEL} Scores each criterion set in AI settings (14.04).`,
    'Scores with quotes.',
    [BAD, CALL_404]
  );
export const searchTranscriptsEndpoint = () =>
  staff(
    'Search transcripts',
    'Words anywhere in a call transcript.',
    'Transcripts.',
    []
  );
export const draftMessageEndpoint = () =>
  staff('Draft a message', `${MODEL} For a lead or a deal (14.07).`, 'Draft.', [
    BAD,
    notFoundResponse('Lead or deal not found.'),
  ]);
export const askReportEndpoint = () =>
  describeEndpoint(
    'Ask about the figures',
    `${MANAGERS} ${MODEL} Figures per member for the period and the one before it, sent to the model and kept with the answer (14.08).`,
    [okResponse('Answer with the figures.'), BAD]
  );
export const getInsightEndpoint = () =>
  staff('One AI output', 'With its evidence and review.', 'Output.', [
    INSIGHT_404,
  ]);
export const reviewInsightEndpoint = () =>
  staff(
    'Review an AI output',
    'Accept, edit (the edit wins) or reject (14.09). Creator or manager.',
    'Output.',
    [BAD, INSIGHT_404, forbiddenResponse('Not the creator or a manager.')]
  );
export const insightTaskEndpoint = () =>
  staff(
    'Make a task from a next step',
    'Only for an accepted or edited call summary with a next step.',
    'Task id.',
    [BAD, INSIGHT_404, conflictResponse('A task was already made.')]
  );
export const leadPriorityEndpoint = () =>
  staff(
    'Lead priority',
    'Open leads scored 0-100 from source conversion, freshness, readiness and score, with reasons (14.05). No model needed.',
    'Leads.',
    []
  );
export const dealRiskEndpoint = () =>
  staff(
    'Deal risk',
    'Open deals scored 0-100 for loss risk from inactivity, passed close date, stage age, overdue tasks and probability, with reasons (14.06). No model needed.',
    'Deals.',
    []
  );
