import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const ADDON = 'Marketing add-on.';

export const listPipelinesEndpoint = () =>
  describeEndpoint(
    'List pipelines with stages',
    `${ADDON} Tenant users. A default pipeline is made on first call.`,
    [okResponse('Pipelines in order.'), forbiddenResponse()]
  );

export const savePipelineEndpoint = () =>
  describeEndpoint(
    'Create or update a pipeline',
    `${ADDON} OWNER and MANAGER. Send all stages in board order; stages left out are removed if they hold no open deal.`,
    [
      okResponse('The pipeline.'),
      createdResponse('Created.'),
      badRequestResponse('Stage has deals or limit reached.'),
      forbiddenResponse(),
    ]
  );

export const deletePipelineEndpoint = () =>
  describeEndpoint(
    'Delete a pipeline',
    `${ADDON} OWNER and MANAGER. Not the last one, and not while it holds open deals.`,
    [
      okResponse('Deleted.'),
      badRequestResponse('Has deals or last pipeline.'),
      notFoundResponse(),
    ]
  );

export const dealBoardEndpoint = () =>
  describeEndpoint(
    'Kanban board',
    `${ADDON} Tenant users; AGENT sees own deals. Open deals per stage with totals and stale counts.`,
    [okResponse('Board columns.'), notFoundResponse()]
  );

export const listDealsEndpoint = () =>
  describeEndpoint(
    'Deal table',
    `${ADDON} Tenant users; AGENT sees own deals. Filter, sort, or ask for stale deals only.`,
    [okResponse('A page of deals.')]
  );

export const getDealEndpoint = () =>
  describeEndpoint('Get a deal', `${ADDON} Tenant users.`, [
    okResponse('The deal.'),
    notFoundResponse(),
  ]);

export const saveDealEndpoint = () =>
  describeEndpoint(
    'Create or update a deal',
    `${ADDON} Tenant users. Stage changes go through /move.`,
    [
      okResponse('The deal.'),
      createdResponse('Created.'),
      badRequestResponse('Required fields of the stage are missing.'),
      notFoundResponse(),
    ]
  );

export const moveDealEndpoint = () =>
  describeEndpoint(
    'Move a deal to another stage',
    `${ADDON} Tenant users. The stage may require fields first.`,
    [
      okResponse('The deal.'),
      badRequestResponse('Closed deal or missing fields.'),
    ]
  );

export const closeDealEndpoint = () =>
  describeEndpoint(
    'Mark a deal won or lost',
    `${ADDON} Tenant users. Lost needs a reason.`,
    [okResponse('The deal.'), badRequestResponse('Already closed.')]
  );

export const reopenDealEndpoint = () =>
  describeEndpoint(
    'Reopen a closed deal',
    `${ADDON} Tenant users. History is kept.`,
    [okResponse('The deal.'), badRequestResponse('Not closed.')]
  );

export const dealHistoryEndpoint = () =>
  describeEndpoint(
    'Deal history',
    `${ADDON} Tenant users. Moves, wins, losses and reopens, newest first.`,
    [okResponse('History rows.'), notFoundResponse()]
  );

export const deleteDealEndpoint = () =>
  describeEndpoint('Delete a deal', `${ADDON} OWNER and MANAGER.`, [
    okResponse('Deleted.'),
    notFoundResponse(),
    forbiddenResponse(),
  ]);

export const dealOrderEndpoint = () =>
  describeEndpoint(
    'Turn a won deal into an order',
    'Tenant users with the marketing add-on. Makes a draft order with one line (title, value) in the core; a second call returns the same order (09.08).',
    [okResponse('Order id and number.'), badRequestResponse('Deal not won.')]
  );
