import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const OWNER = 'OWNER only.';
const MANAGERS = 'OWNER and MANAGER.';
const STAFF = 'Any staff role.';
const PORTAL = 'Portal customer (portal cookie).';

const read = (summary: string, who: string) =>
  describeEndpoint(summary, who, [okResponse('Loaded.')]);

export const listTypesEndpoint = () =>
  read('Custom record types', `${STAFF} Only types the role may see (24.01).`);

export const getTypeEndpoint = () =>
  describeEndpoint('One record type', STAFF, [
    okResponse('The type with canEdit for the caller.'),
    notFoundResponse('No such key.'),
    forbiddenResponse('The role may not see it.'),
  ]);

export const saveTypeEndpoint = () =>
  describeEndpoint(
    'Save a record type',
    `${MANAGERS} Fields, life cycle states and access by role (24.01). Every save is kept as a version (24.05). A change that drops or retypes a field that holds data, drops a used select option or drops a used state is refused with 409.`,
    [
      okResponse('Saved.'),
      badRequestResponse('Duplicate field keys, empty select or bad states.'),
      conflictResponse('Key taken or breaking change.'),
    ]
  );

export const layoutEndpoint = () =>
  read(
    'Layout for my role',
    `${STAFF} Sections and fields this role sees (24.03); all fields when none is saved.`
  );

export const layoutsEndpoint = () =>
  read('Layouts of every role', `${MANAGERS} (24.03)`);

export const saveLayoutEndpoint = () =>
  describeEndpoint('Save a role layout', `${MANAGERS} (24.03)`, [
    okResponse('Saved.'),
    badRequestResponse('A field key is not on the type.'),
  ]);

export const listRecordsEndpoint = () =>
  read('Records of a type', `${STAFF} Filter by state, contact or title.`);

export const getRecordEndpoint = () =>
  describeEndpoint('One record', STAFF, [
    okResponse('The record.'),
    notFoundResponse('Not found.'),
  ]);

export const saveRecordEndpoint = () =>
  describeEndpoint(
    'Save a record',
    `${STAFF} Roles in editRoles only. data is checked against the fields; unknown keys are dropped. New records start in the initial state.`,
    [
      okResponse('Saved.'),
      badRequestResponse('Missing or invalid fields.'),
      forbiddenResponse('The role may not edit this type.'),
    ]
  );

export const moveRecordEndpoint = () =>
  describeEndpoint(
    'Move a record to another state',
    `${STAFF} Only along the life cycle's allowed moves (24.01).`,
    [okResponse('Moved.'), badRequestResponse('Move not allowed.')]
  );

export const deleteRecordEndpoint = () =>
  describeEndpoint('Delete a record', STAFF, [okResponse('Moved to trash.')]);

export const listRelationsEndpoint = () =>
  read('Relation types', `${STAFF} (24.02)`);

export const saveRelationEndpoint = () =>
  describeEndpoint(
    'Save a relation type',
    `${MANAGERS} Each side is "contact" or a type key. one_to_one: one link each side; one_to_many: each "to" record has one "from"; many_to_many: no limit. Sides and cardinality cannot change while links exist.`,
    [
      okResponse('Saved.'),
      badRequestResponse('Unknown side.'),
      conflictResponse('Key taken or links exist.'),
    ]
  );

export const listLinksEndpoint = () =>
  read('Links of a record or contact', `${STAFF} Both directions.`);

export const createLinkEndpoint = () =>
  describeEndpoint('Link two records', `${STAFF} (24.02)`, [
    createdResponse('Linked.'),
    badRequestResponse('Wrong sides or the cardinality is full.'),
    conflictResponse('Already linked.'),
  ]);

export const deleteLinkEndpoint = () =>
  describeEndpoint('Remove a link', STAFF, [okResponse('Removed.')]);

export const listVersionsEndpoint = () =>
  read('Versions of one configuration', `${MANAGERS} Newest first (24.05).`);

export const restoreVersionEndpoint = () =>
  describeEndpoint(
    'Restore a version',
    `${OWNER} Saves the old copy as a new version; refused like any breaking change (24.05).`,
    [okResponse('The versions after restore.'), conflictResponse('Breaking.')]
  );

export const listFlowsEndpoint = () =>
  read('Approval chains', `${STAFF} (24.07)`);

export const saveFlowEndpoint = () =>
  describeEndpoint(
    'Save an approval chain',
    `${MANAGERS} Each step names a role (MANAGER also lets OWNER decide) or one user. Requests at or below autoApproveBelow rials pass at once.`,
    [okResponse('Saved.'), badRequestResponse('A step has no approver.')]
  );

export const listApprovalsEndpoint = () =>
  read(
    'Approval requests',
    `${STAFF} scope=waiting (default): on my step now; mine: I asked; all: managers.`
  );

export const createApprovalEndpoint = () =>
  describeEndpoint(
    'Ask for approval',
    `${STAFF} Starts the active chain with this key. When it ends, "approval.decided" is emitted with subjectKind and subjectId so the owning module can act.`,
    [createdResponse('The request.'), notFoundResponse('No active chain.')]
  );

export const decideApprovalEndpoint = () =>
  describeEndpoint(
    'Approve or reject the current step',
    `${STAFF} Only the step's approver. A reject ends the chain.`,
    [
      okResponse('The request after the decision.'),
      forbiddenResponse('Not your step.'),
    ]
  );

export const cancelApprovalEndpoint = () =>
  describeEndpoint('Cancel a request', `${STAFF} The requester or a manager.`, [
    okResponse('Cancelled.'),
  ]);

export const listResourcesEndpoint = () =>
  read('Bookable resources', `${STAFF} People, rooms and equipment (24.10).`);

export const saveResourceEndpoint = () =>
  describeEndpoint('Save a resource', MANAGERS, [okResponse('Saved.')]);

export const listBookingsEndpoint = () =>
  read('Bookings in a time window', `${STAFF} Live bookings only.`);

export const createBookingEndpoint = () =>
  describeEndpoint(
    'Book resources together',
    `${STAFF} All resources are locked and checked in one transaction; any overlap with a live booking is refused with 409 naming the busy resources (24.10). At most 24 hours.`,
    [
      createdResponse('Booked.'),
      badRequestResponse('Bad time or inactive resource.'),
      conflictResponse('A resource is busy.'),
    ]
  );

export const cancelBookingEndpoint = () =>
  describeEndpoint('Cancel a booking', STAFF, [okResponse('Cancelled.')]);

export const listPagesEndpoint = () =>
  read('Portal pages', `${MANAGERS} (24.11)`);

export const savePageEndpoint = () =>
  describeEndpoint(
    'Save a portal page',
    `${MANAGERS} Blocks: text, records (the customer's own records of a type), request_form (the customer adds a record), files.`,
    [okResponse('Saved.'), badRequestResponse('A block names an unknown type.')]
  );

export const portalPagesEndpoint = () =>
  read('Published pages', `${PORTAL} (24.11)`);

export const portalPageEndpoint = () =>
  describeEndpoint(
    'One published page',
    `${PORTAL} Records show only portal-visible fields and only the customer's own.`,
    [okResponse('The page.'), notFoundResponse('Not published.')]
  );

export const portalRequestEndpoint = () =>
  describeEndpoint(
    'Send a request form',
    `${PORTAL} Creates a record of the block's type for the customer.`,
    [createdResponse('The record.'), badRequestResponse('Not a form block.')]
  );

export const listPackagesEndpoint = () =>
  read(
    'Add-on packages',
    `${MANAGERS} Version, needed core range, what it installs and why it cannot install now (24.04, 24.09).`
  );

export const installPackageEndpoint = () =>
  describeEndpoint(
    'Install or upgrade a package',
    `${OWNER} Refused unless the package is in the subscription, the core version fits and dependencies are installed. Adds missing record types, role layouts, approval chains and portal pages; existing ones are kept.`,
    [okResponse('The package after install.'), badRequestResponse('A blocker.')]
  );
