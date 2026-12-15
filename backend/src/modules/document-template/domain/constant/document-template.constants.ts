export const DT_NAME_MAX_LENGTH = 120;
export const DT_BODY_MAX_LENGTH = 20000;
export const DT_LIST_MAX = 100;
const KILOBYTE = 1024;
const LOGO_MAX_KILOBYTES = 300;
/** A logo is kept inline as a data URL, so it prints without another request. */
export const DT_LOGO_MAX_LENGTH = LOGO_MAX_KILOBYTES * KILOBYTE;
export const DT_LOGO_PATTERN =
  /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/;
/** A line that holds only this marker becomes the table of lines. */
export const DT_ITEMS_MARKER = '{{items}}';
export const DT_AUDIT_TYPE = 'document_template';
