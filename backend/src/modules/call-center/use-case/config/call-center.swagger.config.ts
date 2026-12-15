import {
  badRequestResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER.';
const STAFF = 'Staff; agents see only their own calls.';
const CALL_NOT_FOUND = notFoundResponse('Call not found.');

export const getCallSettingsEndpoint = () =>
  describeEndpoint(
    'Call center settings',
    `${MANAGERS} Events token, click-to-call bridge, extensions, missed-call and recording rules. Made with a fresh token on first read.`,
    [okResponse('The settings; the dialer token is never returned.')]
  );

export const saveCallSettingsEndpoint = () =>
  describeEndpoint(
    'Save call center settings',
    `${MANAGERS} One user per extension. dialerToken left out keeps the old one. Recordings are kept only when isRecordingEnabled; links older than recordingRetentionDays are cleared each night (06.15).`,
    [
      okResponse('The settings.'),
      badRequestResponse('Extension or user invalid.'),
    ]
  );

export const rotateCallTokenEndpoint = () =>
  describeEndpoint(
    'New events URL',
    `${MANAGERS} The old events URL stops working at once.`,
    [okResponse('The settings with the new token.')]
  );

export const callEventEndpoint = () =>
  describeEndpoint(
    'Phone system event',
    'No login; the token in the path is the secret (06.02). Send ringing (with direction, from, to, extension), answered, hangup and recording (with recordingUrl) for each callId. A click-to-call bridge adds crmCallId on the first event. Repeats are ignored. A missed inbound call opens a follow-up task (06.05).',
    [
      okResponse('Accepted; the CRM call id.'),
      badRequestResponse('Event incomplete.'),
      notFoundResponse('Unknown token.'),
    ]
  );

export const listCallsEndpoint = () =>
  describeEndpoint(
    'Calls',
    `${STAFF} Newest first; filters for direction, status, result, contact and calls with no result yet.`,
    [okResponse('A page of calls.')]
  );

export const liveCallsEndpoint = () =>
  describeEndpoint(
    'My live calls',
    'Staff. Ringing or answered calls on my extension in the last two minutes, with the caller matched by phone, for the screen pop (06.04). Poll every few seconds.',
    [okResponse('Live calls.')]
  );

export const callStatsEndpoint = () =>
  describeEndpoint(
    'Call figures',
    `${MANAGERS} Per operator: calls, inbound, outbound, answered, missed, average wait and talk seconds (06.13).`,
    [okResponse('One row per operator.')]
  );

export const getCallEndpoint = () =>
  describeEndpoint('One call', STAFF, [
    okResponse('The call.'),
    CALL_NOT_FOUND,
  ]);

export const dialEndpoint = () =>
  describeEndpoint(
    'Click to call',
    "Staff. Rings my extension, then the number or the contact's first phone (06.03). Refused with 409 while a colleague is on a call with that number (03.10).",
    [
      okResponse('The new call.'),
      badRequestResponse(
        'No bridge, no extension, bad number, or the bridge refused.'
      ),
    ]
  );

export const callResultEndpoint = () =>
  describeEndpoint(
    'Save the call result',
    `${STAFF} Standard outcome and note (06.07, 06.08). needs_follow_up requires nextActionAt and nextActionUserId and opens a task (06.09). The first result adds the call to the contact's history.`,
    [
      okResponse('The call.'),
      badRequestResponse('Not ended or next step missing.'),
      CALL_NOT_FOUND,
    ]
  );

export const transferCallEndpoint = () =>
  describeEndpoint(
    'Hand the call to a colleague',
    `${STAFF} The colleague becomes the call's operator and is notified; history stays (06.12).`,
    [
      okResponse('The call.'),
      badRequestResponse('User invalid.'),
      CALL_NOT_FOUND,
    ]
  );

export const callLeadEndpoint = () =>
  describeEndpoint(
    'Lead from a call',
    `${STAFF} Makes a lead (channel call) for the caller's number, once (02.05).`,
    [
      okResponse('The lead id.'),
      badRequestResponse('Phone not accepted for a lead.'),
      CALL_NOT_FOUND,
    ]
  );

export const callRecordingEndpoint = () =>
  describeEndpoint(
    'Recording link',
    `${STAFF} Only for managers and the call's own operator (06.06, 06.15).`,
    [
      okResponse('The link.'),
      notFoundResponse('No recording or call not found.'),
    ]
  );
