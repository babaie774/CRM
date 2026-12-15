import {
  badRequestResponse,
  describeEndpoint,
  forbiddenResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

export const securityPolicyEndpoint = () =>
  describeEndpoint(
    'Security and data keep policy',
    'OWNER and MANAGER. Whether managers must use two-step sign-in, how long the security and message logs are kept, and the fixed trash and backup periods (12.09, 12.11).',
    [okResponse('The policy.'), forbiddenResponse()]
  );

export const saveSecurityPolicyEndpoint = () =>
  describeEndpoint(
    'Save security and data keep policy',
    'OWNER only. A keep period is 30 to 3650 days, or null to keep everything. Old rows are deleted by the nightly worker job.',
    [
      okResponse('Saved.'),
      badRequestResponse('Keep period out of range.'),
      forbiddenResponse(),
    ]
  );
