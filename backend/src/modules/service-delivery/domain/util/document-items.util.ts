import { DocumentItem } from '../entity';
import { DocumentItemStatus, DocumentRequestStatus } from '../enum';

/** Where a request stands, read from its items (25.29). */
export const documentStatus = (
  items: DocumentItem[]
): DocumentRequestStatus => {
  const required = items.filter(item => item.isRequired);
  if (required.every(item => item.status === DocumentItemStatus.ACCEPTED)) {
    return DocumentRequestStatus.COMPLETE;
  }
  const isAllSent = required.every(
    item =>
      item.status === DocumentItemStatus.SUBMITTED ||
      item.status === DocumentItemStatus.ACCEPTED
  );
  return isAllSent
    ? DocumentRequestStatus.IN_REVIEW
    : DocumentRequestStatus.OPEN;
};

/** A key from the label's position, stable while the request lives. */
export const itemKey = (index: number): string => `item${index + 1}`;
