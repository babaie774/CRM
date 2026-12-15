import { AttachmentVisibility } from '../enum';

import { canSeeAttachment, toSafeFileName } from './attachment-access.util';

const agent = { userId: 'agent', isManager: false };
const manager = { userId: 'manager', isManager: true };

describe('canSeeAttachment', () => {
  it('shows team files to everyone', () => {
    const file = {
      visibility: AttachmentVisibility.TEAM,
      uploadedByUserId: 'x',
    };
    expect(canSeeAttachment(file, agent)).toBe(true);
  });

  it('shows manager files to managers and the uploader only', () => {
    const file = {
      visibility: AttachmentVisibility.MANAGERS,
      uploadedByUserId: 'x',
    };
    expect(canSeeAttachment(file, agent)).toBe(false);
    expect(canSeeAttachment(file, manager)).toBe(true);
    expect(canSeeAttachment(file, { userId: 'x', isManager: false })).toBe(
      true
    );
  });

  it('hides private files even from managers', () => {
    const file = {
      visibility: AttachmentVisibility.PRIVATE,
      uploadedByUserId: 'x',
    };
    expect(canSeeAttachment(file, manager)).toBe(false);
  });
});

describe('toSafeFileName', () => {
  it('drops folders and unsafe characters', () => {
    expect(toSafeFileName('../../etc/pa:ss?wd.txt', 50)).toBe('pa_ss_wd.txt');
  });

  it('keeps the end of a long name and falls back when empty', () => {
    expect(toSafeFileName('abcdef.pdf', 6)).toBe('ef.pdf');
    expect(toSafeFileName('  ', 10)).toBe('file');
  });
});
