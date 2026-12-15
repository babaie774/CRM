import { randomBytes } from 'node:crypto';

import { SURVEY_LINK_PATH, SURVEY_TOKEN_BYTES } from '../../domain/constant';

export const newSurveyToken = (): string =>
  randomBytes(SURVEY_TOKEN_BYTES).toString('base64url');

export const surveyUrl = (webUrl: string, token: string): string =>
  `${webUrl.replace(/\/+$/, '')}${SURVEY_LINK_PATH}/${token}`;
