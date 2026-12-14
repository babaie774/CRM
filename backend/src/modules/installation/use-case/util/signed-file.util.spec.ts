import { generateKeyPairSync, sign } from 'node:crypto';

import { PackageKey } from '@modules/base/auth/domain/enum';

import { LicenseBinding, SignedFileKind } from '../../domain/constant';

import {
  isPastDate,
  LicensePayload,
  ModulePayload,
  readSignedFile,
} from './signed-file.util';

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const PUBLIC_PEM = publicKey.export({ type: 'spki', format: 'pem' }).toString();
const other = generateKeyPairSync('ed25519');

const signFile = (
  kind: SignedFileKind,
  payload: object,
  key = privateKey
): string => {
  const data = Buffer.from(JSON.stringify(payload));
  return JSON.stringify({
    format: 'crm-signed-file',
    kind,
    data: data.toString('base64'),
    signature: sign(null, data, key).toString('base64'),
  });
};

const LICENSE: LicensePayload = {
  licenseId: 'L-1',
  customer: 'Navid',
  issuedAt: '2026-12-01T00:00:00Z',
  expiresAt: '2027-12-01T00:00:00Z',
  maxUsers: 10,
  maxStorageMb: 1000,
  maxSmsPerMonth: 500,
  modules: [PackageKey.CORE, PackageKey.CLINIC],
  binding: { type: LicenseBinding.MACHINE, fingerprint: 'abc' },
};

describe('readSignedFile', () => {
  it('reads a license signed with the vendor key', () => {
    const result = readSignedFile<LicensePayload>(
      signFile(SignedFileKind.LICENSE, LICENSE),
      SignedFileKind.LICENSE,
      PUBLIC_PEM
    );
    expect(result).toEqual({ ok: true, payload: LICENSE });
  });

  it('refuses a file signed with another key', () => {
    const result = readSignedFile(
      signFile(SignedFileKind.LICENSE, LICENSE, other.privateKey),
      SignedFileKind.LICENSE,
      PUBLIC_PEM
    );
    expect(result).toEqual({ ok: false, reason: 'signature' });
  });

  it('refuses a payload changed after signing', () => {
    const file = JSON.parse(signFile(SignedFileKind.LICENSE, LICENSE)) as {
      data: string;
    };
    file.data = Buffer.from(
      JSON.stringify({ ...LICENSE, maxUsers: 999 })
    ).toString('base64');
    const result = readSignedFile(
      JSON.stringify({ ...file, format: 'crm-signed-file', kind: 'license' }),
      SignedFileKind.LICENSE,
      PUBLIC_PEM
    );
    expect(result.ok).toBe(false);
  });

  it('refuses a module file given as a license', () => {
    const module: ModulePayload = {
      activationId: 'A-1',
      licenseId: 'L-1',
      module: PackageKey.EDUCATION,
      issuedAt: '2026-12-01T00:00:00Z',
      expiresAt: null,
    };
    expect(
      readSignedFile(
        signFile(SignedFileKind.MODULE, module),
        SignedFileKind.LICENSE,
        PUBLIC_PEM
      )
    ).toEqual({ ok: false, reason: 'kind' });
    expect(
      readSignedFile(
        signFile(SignedFileKind.MODULE, module),
        SignedFileKind.MODULE,
        PUBLIC_PEM
      )
    ).toEqual({ ok: true, payload: module });
  });

  it('refuses an unknown module and junk text', () => {
    expect(
      readSignedFile(
        signFile(SignedFileKind.LICENSE, { ...LICENSE, modules: ['erp'] }),
        SignedFileKind.LICENSE,
        PUBLIC_PEM
      )
    ).toEqual({ ok: false, reason: 'unreadable' });
    expect(
      readSignedFile('not json', SignedFileKind.LICENSE, PUBLIC_PEM)
    ).toEqual({ ok: false, reason: 'unreadable' });
  });

  it('treats a null end date as never past', () => {
    expect(isPastDate(null)).toBe(false);
    expect(isPastDate('2000-01-01T00:00:00Z')).toBe(true);
  });
});
