import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const READ =
  'Marketing add-on. Any tenant user can read; figures count every lead of the tenant.';
const MANAGERS = 'Marketing add-on. OWNER and MANAGER only.';
const FIGURES =
  'Each campaign carries spent (sum of costs), leads, valid leads, customers, cost per valid lead (08.11), cost per customer (08.12) and conversion rate (08.13).';

export const listCampaignsEndpoint = () =>
  describeEndpoint(
    'Campaign list',
    `${READ} Filters: status, channel, name. ${FIGURES}`,
    [okResponse('A page of campaigns.')]
  );

export const getCampaignEndpoint = () =>
  describeEndpoint('Get a campaign', `${READ} ${FIGURES}`, [
    okResponse('The campaign.'),
    notFoundResponse(),
  ]);

export const saveCampaignEndpoint = () =>
  describeEndpoint(
    'Save a campaign',
    `${MANAGERS} Name, channel (08.02), dates, budget, target audience (08.05) and an optional utm_campaign: new leads carrying it join the campaign (02.09).`,
    [
      createdResponse('The campaign.'),
      badRequestResponse('End before start, or a malformed UTM value.'),
      conflictResponse('Another campaign uses that UTM value.'),
      notFoundResponse(),
    ]
  );

export const deleteCampaignEndpoint = () =>
  describeEndpoint(
    'Delete a campaign',
    `${MANAGERS} Goes to the recycle bin; its leads keep the link.`,
    [okResponse('Deleted.'), notFoundResponse()]
  );

export const listCampaignCostsEndpoint = () =>
  describeEndpoint('Campaign costs', `${MANAGERS} Newest first (08.03).`, [
    okResponse('The cost rows.'),
    notFoundResponse(),
  ]);

export const addCampaignCostEndpoint = () =>
  describeEndpoint('Add a campaign cost', `${MANAGERS} At most 500 rows.`, [
    createdResponse('The cost row.'),
    badRequestResponse('Too many rows or invalid amount.'),
    notFoundResponse(),
  ]);

export const deleteCampaignCostEndpoint = () =>
  describeEndpoint('Delete a campaign cost', MANAGERS, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const listReferrersEndpoint = () =>
  describeEndpoint(
    'Top referrers',
    `${READ} The 50 contacts who introduced the most leads, with how many became customers (08.14).`,
    [okResponse('The referrers.')]
  );

const MARKETING_STAFF =
  'Staff, marketing add-on; agents only for their own contacts.';

export const listTouchesEndpoint = () =>
  describeEndpoint(
    "A customer's touches",
    `${MARKETING_STAFF} Every campaign, referral or source the customer met, oldest first (25.08). Leads add them by themselves.`,
    [okResponse('The touches.'), notFoundResponse('No such contact.')]
  );

export const addTouchEndpoint = () =>
  describeEndpoint(
    'Add a touch by hand',
    `${MARKETING_STAFF} Returns all touches of the contact.`,
    [
      createdResponse('Added.'),
      badRequestResponse('No campaign, referrer or source, or 100 touches.'),
      notFoundResponse('No such contact, campaign or referrer.'),
    ]
  );

export const deleteTouchEndpoint = () =>
  describeEndpoint('Delete a touch', `${MARKETING_STAFF}`, [
    okResponse('Deleted.'),
    notFoundResponse('No such touch.'),
  ]);

export const attributionReportEndpoint = () =>
  describeEndpoint(
    'Multi-touch attribution report',
    'OWNER and MANAGER, marketing add-on. Money paid in the range, shared between the touches of each paying customer: first, last, linear (default) or position (40/20/40) model (25.08).',
    [okResponse('The report.'), badRequestResponse('Bad range.')]
  );
