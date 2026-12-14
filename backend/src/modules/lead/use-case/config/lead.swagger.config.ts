import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE =
  'Tenant users. An AGENT sees only the leads it owns; OWNER and MANAGER see all, including the unassigned queue.';
const MANAGERS = 'OWNER and MANAGER only.';

export const listLeadsEndpoint = () =>
  describeEndpoint(
    'Lead list',
    `${SCOPE} Filters: status, quality, owner, unassigned only, campaign, contact, source. Newest first.`,
    [okResponse('A page of leads.')]
  );

export const getLeadEndpoint = () =>
  describeEndpoint('Get a lead', `${SCOPE} With its score and names.`, [
    okResponse('The lead.'),
    notFoundResponse(),
  ]);

export const createLeadEndpoint = () =>
  describeEndpoint(
    'Register a lead',
    `${SCOPE} Give contactId, or a phone (with name, email, city): an existing contact with that phone is reused, otherwise a new LEAD contact is made (02.10). A new contact with no name or a malformed phone goes to the review queue (02.09). An AGENT's own lead is assigned to it; with the marketing add-on, routing rules may assign the rest. An API key with write scope can call this too (02.04).`,
    [
      createdResponse('The lead.'),
      badRequestResponse('No contact or phone, unknown product or referrer.'),
      notFoundResponse('Contact not found.'),
    ]
  );

export const updateLeadEndpoint = () =>
  describeEndpoint(
    'Edit a lead',
    `${SCOPE} Needs, interests, objections, budget, timeframe, readiness, manual score, quality (04.02–04.10). Only given fields change.`,
    [
      okResponse('The lead.'),
      badRequestResponse('Invalid values.'),
      notFoundResponse(),
    ]
  );

export const statusLeadEndpoint = () =>
  describeEndpoint(
    'Change lead status',
    `${SCOPE} "lost" needs a lost reason (04.11). Reopening a closed lead needs a note. "invalid" also marks the quality invalid.`,
    [
      okResponse('The lead.'),
      badRequestResponse('Missing lost reason or reopen note.'),
      notFoundResponse(),
    ]
  );

export const assignLeadEndpoint = () =>
  describeEndpoint(
    'Assign a lead',
    `${SCOPE} Managers assign anyone (or null for the queue); an AGENT can only take an unassigned lead for itself. Moving an owned lead needs a reason (03.08, 03.09). The new owner is notified and also becomes the contact's owner if it had none.`,
    [
      okResponse('The lead.'),
      badRequestResponse('Same owner, inactive user, or no reason.'),
      forbiddenResponse(),
      notFoundResponse(),
    ]
  );

export const transferLeadsEndpoint = () =>
  describeEndpoint(
    'Transfer open leads',
    `${MANAGERS} Moves up to 200 open leads of one user to another, or back to the queue, with a reason (03.08).`,
    [
      okResponse('How many moved.'),
      badRequestResponse('Inactive user or no reason.'),
      forbiddenResponse(),
    ]
  );

export const historyLeadEndpoint = () =>
  describeEndpoint(
    'Lead history',
    `${SCOPE} Status changes and every assignment with who, when and why; system moves show no actor (03.09).`,
    [okResponse('The latest entries, newest first.'), notFoundResponse()]
  );

export const listLostReasonsEndpoint = () =>
  describeEndpoint(
    'Lost reasons',
    'Tenant users. The tenant list of reasons a lead or deal dropped out (04.11).',
    [okResponse('All reasons, in order.')]
  );

export const saveLostReasonEndpoint = () =>
  describeEndpoint('Save a lost reason', `${MANAGERS} At most 50.`, [
    okResponse('The reason.'),
    badRequestResponse('Too many reasons or invalid label.'),
    notFoundResponse(),
  ]);

export const deleteLostReasonEndpoint = () =>
  describeEndpoint(
    'Delete a lost reason',
    `${MANAGERS} Leads that used it keep the reference.`,
    [okResponse('Deleted.'), notFoundResponse()]
  );
