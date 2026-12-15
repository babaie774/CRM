import { DocumentItem } from '../entity';
import {
  DocumentItemKind,
  DocumentItemStatus,
  DocumentRequestStatus,
} from '../enum';

import { documentStatus } from './document-items.util';

const item = (status: DocumentItemStatus, isRequired = true): DocumentItem => ({
  key: 'k',
  label: 'l',
  kind: DocumentItemKind.FILE,
  isRequired,
  status,
  textValue: null,
  attachmentId: null,
  fileName: null,
  reviewNote: null,
  sentAt: null,
});

describe('documentStatus', () => {
  it('is open while a required item is missing or rejected', () => {
    expect(
      documentStatus([
        item(DocumentItemStatus.ACCEPTED),
        item(DocumentItemStatus.REJECTED),
      ])
    ).toBe(DocumentRequestStatus.OPEN);
  });

  it('waits for review once every required item is sent', () => {
    expect(
      documentStatus([
        item(DocumentItemStatus.SUBMITTED),
        item(DocumentItemStatus.MISSING, false),
      ])
    ).toBe(DocumentRequestStatus.IN_REVIEW);
  });

  it('is complete when every required item is accepted', () => {
    expect(
      documentStatus([
        item(DocumentItemStatus.ACCEPTED),
        item(DocumentItemStatus.MISSING, false),
      ])
    ).toBe(DocumentRequestStatus.COMPLETE);
  });
});
