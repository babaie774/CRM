import {
  badRequestResponse,
  conflictResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const WHO = 'OWNER and MANAGER.';

export const surveySettingsEndpoint = () =>
  describeEndpoint(
    'Survey settings',
    `${WHO} After which events a satisfaction SMS goes out, and its text (20.11).`,
    [okResponse('The settings.'), forbiddenResponse()]
  );

export const saveSurveySettingsEndpoint = () =>
  describeEndpoint(
    'Save survey settings',
    `${WHO} The worker checks every 10 minutes for invoices just paid, visits closed, tickets resolved or closed and appointments attended, and sends one SMS per record.`,
    [okResponse('Saved.'), badRequestResponse('Text has no {link}.')]
  );

export const surveySummaryEndpoint = () =>
  describeEndpoint(
    'Satisfaction report',
    `${WHO} Sent and answered surveys, average score and answers per score, per event kind, for the last N days.`,
    [okResponse('The report.')]
  );

export const surveyAnswersEndpoint = () =>
  describeEndpoint('Survey answers', `${WHO} Newest answer first.`, [
    okResponse('A page of answers.'),
  ]);

export const publicSurveyEndpoint = () =>
  describeEndpoint(
    'Open a survey',
    'Public. The business name and whether it was already answered.',
    [okResponse('The survey.'), notFoundResponse('Unknown link.')]
  );

export const answerSurveyEndpoint = () =>
  describeEndpoint(
    'Answer a survey',
    'Public. A score of 1 to 5 and an optional comment, once.',
    [
      okResponse('Saved.'),
      notFoundResponse('Unknown link.'),
      conflictResponse('Already answered.'),
    ]
  );
