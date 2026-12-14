/** The API version add-on packages check against (24.09). */
export const CORE_API_VERSION = '1.6.0';

export const EXT_KEY_MAX_LENGTH = 40;
export const EXT_NAME_MAX_LENGTH = 80;
export const EXT_TEXT_MAX_LENGTH = 2000;
export const EXT_NOTE_MAX_LENGTH = 500;
export const EXT_FIELDS_MAX = 40;
export const EXT_OPTIONS_MAX = 30;
export const EXT_STATES_MAX = 15;
export const EXT_SECTIONS_MAX = 10;
export const EXT_STEPS_MAX = 6;
export const EXT_BLOCKS_MAX = 12;
export const EXT_RESOURCES_PER_BOOKING_MAX = 10;
/** Longest booking a resource can take in one go. */
export const BOOKING_MAX_HOURS = 24;
/** Bookings returned by one calendar query. */
export const BOOKING_LIST_MAX = 500;
/** Records shown in one portal block. */
export const PORTAL_BLOCK_RECORDS_MAX = 50;
/** Lower-case latin key: starts with a letter, then letters, digits or _. */
export const EXT_KEY_PATTERN = /^[a-z][a-z0-9_]*$/;

export const EXT_AUDIT_RECORD = 'object_record';
export const EXT_AUDIT_APPROVAL = 'approval_request';
export const EXT_AUDIT_BOOKING = 'resource_booking';
export const EXT_AUDIT_PACKAGE = 'package_install';

/** Fired when an approval chain ends, so other modules can act on it. */
export const APPROVAL_DECIDED_EVENT = 'approval.decided';
