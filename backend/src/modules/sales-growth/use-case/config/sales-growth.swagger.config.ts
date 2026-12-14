import {
  badRequestResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER, marketing add-on.';
const STAFF = 'Staff, marketing add-on.';
const CODE_NOT_FOUND = notFoundResponse('Code not found.');

export const getGrowthSettingsEndpoint = () =>
  describeEndpoint(
    'Sales growth settings',
    `${MANAGERS} Discount approval limits, commission shares and loyalty rules; defaults when never saved.`,
    [okResponse('The settings.')]
  );

export const saveGrowthSettingsEndpoint = () =>
  describeEndpoint(
    'Save sales growth settings',
    `${MANAGERS} Agents' codes above the approval limits wait for a manager (10.06). Commission shares are percents of the deal value (25.06). Loyalty gives one point per rialsPerPoint paid; tiers need rising points (25.23).`,
    [okResponse('The settings.'), badRequestResponse('Tiers invalid.')]
  );

export const listCodesEndpoint = () =>
  describeEndpoint(
    'Discount codes',
    `${STAFF} Newest first, filter by status.`,
    [okResponse('A page of codes.')]
  );

export const createCodeEndpoint = () =>
  describeEndpoint(
    'Create a discount code',
    `${STAFF} Percent or rials, optional dates, use quota, minimum purchase and allowed customers (25.09). An agent's code above the approval limit starts as pending.`,
    [
      okResponse('The code, active or pending.'),
      badRequestResponse('Value or dates invalid.'),
      notFoundResponse('A contact not found.'),
    ]
  );

export const decideCodeEndpoint = () =>
  describeEndpoint(
    'Approve or reject a discount code',
    `${MANAGERS} Only a pending code (10.06).`,
    [
      okResponse('The code.'),
      badRequestResponse('Not pending.'),
      CODE_NOT_FOUND,
    ]
  );

export const archiveCodeEndpoint = () =>
  describeEndpoint(
    'Archive a discount code',
    `${MANAGERS} It can no longer be used.`,
    [okResponse('The code.'), CODE_NOT_FOUND]
  );

export const checkCodeEndpoint = () =>
  describeEndpoint(
    'Check a discount code',
    `${STAFF} For one customer and purchase amount: the discount and what is left to pay. Nothing is used.`,
    [
      okResponse('Discount and payable.'),
      badRequestResponse(
        'Not active, not started, expired, used up, not allowed or below the minimum.'
      ),
      CODE_NOT_FOUND,
    ]
  );

export const redeemCodeEndpoint = () =>
  describeEndpoint(
    'Use a discount code',
    `${STAFF} Checks, then takes one use of the quota and records it.`,
    [
      okResponse('Discount and payable.'),
      badRequestResponse('The code cannot be used.'),
      CODE_NOT_FOUND,
    ]
  );

export const listCommissionsEndpoint = () =>
  describeEndpoint(
    'Commissions',
    `${STAFF} Agents see only their own lines; managers can filter by user and status (25.06).`,
    [okResponse('A page of commission lines.')]
  );

export const addCommissionEndpoint = () =>
  describeEndpoint(
    'Add a commission line',
    `${MANAGERS} For a helping expert or a referrer on a won deal; the share in the settings unless a percent is given. The owner's line is made when the deal is won.`,
    [
      okResponse('The line.'),
      badRequestResponse('Deal not won, or user or name missing.'),
      notFoundResponse('Deal not found.'),
    ]
  );

export const commissionStatusEndpoint = () =>
  describeEndpoint(
    'Change a commission status',
    `${MANAGERS} Pending to approved or cancelled; approved to paid or cancelled.`,
    [
      okResponse('The line.'),
      badRequestResponse('Move not allowed.'),
      notFoundResponse('Commission not found.'),
    ]
  );

export const loyaltyAccountEndpoint = () =>
  describeEndpoint(
    'Loyalty account of a customer',
    `${STAFF} Points, tier, next tier and the last 20 changes (25.23).`,
    [okResponse('The account.'), notFoundResponse('Contact not found.')]
  );

export const adjustLoyaltyEndpoint = () =>
  describeEndpoint(
    'Add or take points',
    `${MANAGERS} With a note; only when loyalty is on.`,
    [
      okResponse('The account after the change.'),
      badRequestResponse('Loyalty off or points invalid.'),
      notFoundResponse('Contact not found.'),
    ]
  );

export const loyaltyTopEndpoint = () =>
  describeEndpoint(
    'Top loyalty customers',
    `${MANAGERS} The 50 customers with the most points.`,
    [okResponse('Customers with points and tier.')]
  );
