import { AttachmentVisibility } from '../enum';
import { AttachmentViewer } from '../interface';

/** The same rule the repository applies in SQL, for one row. */
export const canSeeAttachment = (
  attachment: {
    visibility: AttachmentVisibility;
    uploadedByUserId: string | null;
  },
  viewer: AttachmentViewer
): boolean =>
  attachment.uploadedByUserId === viewer.userId ||
  attachment.visibility === AttachmentVisibility.TEAM ||
  (attachment.visibility === AttachmentVisibility.MANAGERS && viewer.isManager);

const UNSAFE_NAME_CHARS = new Set([
  '\\',
  '/',
  ':',
  '*',
  '?',
  '"',
  '<',
  '>',
  '|',
]);
const FIRST_PRINTABLE_CODE = 32;
const FALLBACK_NAME = 'file';

const isUnsafeChar = (char: string): boolean =>
  UNSAFE_NAME_CHARS.has(char) || char.charCodeAt(0) < FIRST_PRINTABLE_CODE;

/** A display name without path parts or control characters. */
export const toSafeFileName = (name: string, maxLength: number): string => {
  const base = name.split(/[\\/]/).pop() ?? '';
  const cleaned = Array.from(base, char => (isUnsafeChar(char) ? '_' : char))
    .join('')
    .trim();
  return (cleaned || FALLBACK_NAME).slice(-maxLength);
};
