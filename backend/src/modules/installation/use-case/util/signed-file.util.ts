import { createPublicKey, verify } from 'node:crypto';

import { PackageKey } from '@modules/base/auth/domain/enum';

import {
  LicenseBinding,
  SIGNED_FILE_MAX_LENGTH,
  SignedFileKind,
} from '../../domain/constant';

/** What the vendor's issue tool writes: the payload in base64 and its Ed25519 signature. */
interface SignedFile {
  format: 'crm-signed-file';
  kind: SignedFileKind;
  data: string;
  signature: string;
}

export type MachineBinding = {
  type: LicenseBinding.MACHINE;
  fingerprint: string;
};
export type UsbBinding = { type: LicenseBinding.USB; keyId: string };

export interface LicensePayload {
  licenseId: string;
  customer: string;
  issuedAt: string;
  /** Null = no end date. */
  expiresAt: string | null;
  maxUsers: number;
  maxStorageMb: number;
  maxSmsPerMonth: number;
  modules: PackageKey[];
  binding: MachineBinding | UsbBinding;
}

export interface ModulePayload {
  activationId: string;
  licenseId: string;
  module: PackageKey;
  issuedAt: string;
  expiresAt: string | null;
}

export interface UsbKeyPayload {
  keyId: string;
}

export type SignedFileFailure = 'unreadable' | 'signature' | 'kind';

export type SignedFileResult<T> =
  { ok: true; payload: T } | { ok: false; reason: SignedFileFailure };

const PACKAGE_KEYS = new Set<string>(Object.values(PackageKey));

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0;

const isDate = (value: unknown): boolean =>
  value === null || (isText(value) && !Number.isNaN(Date.parse(value)));

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0;

function parseEnvelope(text: string): SignedFile | null {
  if (text.length > SIGNED_FILE_MAX_LENGTH) return null;
  try {
    const value = JSON.parse(text) as Partial<SignedFile>;
    if (
      value.format !== 'crm-signed-file' ||
      !isText(value.kind) ||
      !isText(value.data) ||
      !isText(value.signature)
    ) {
      return null;
    }
    return value as SignedFile;
  } catch {
    return null;
  }
}

const isModulePayload = (payload: Record<string, unknown>): boolean =>
  isText(payload.activationId) &&
  isText(payload.licenseId) &&
  isText(payload.module) &&
  PACKAGE_KEYS.has(payload.module) &&
  isDate(payload.expiresAt);

function isBindingValid(binding: unknown): boolean {
  if (typeof binding !== 'object' || binding === null) return false;
  const value = binding as Record<string, unknown>;
  if (value.type === LicenseBinding.MACHINE) return isText(value.fingerprint);
  return value.type === LicenseBinding.USB && isText(value.keyId);
}

const isModuleList = (value: unknown): boolean =>
  Array.isArray(value) &&
  value.every(item => isText(item) && PACKAGE_KEYS.has(item));

const isLicensePayload = (payload: Record<string, unknown>): boolean =>
  isText(payload.licenseId) &&
  isText(payload.customer) &&
  isDate(payload.expiresAt) &&
  isCount(payload.maxUsers) &&
  isCount(payload.maxStorageMb) &&
  isCount(payload.maxSmsPerMonth) &&
  isModuleList(payload.modules) &&
  isBindingValid(payload.binding);

function isValidPayload(kind: SignedFileKind, value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false;
  const payload = value as Record<string, unknown>;
  if (kind === SignedFileKind.USB_KEY) return isText(payload.keyId);
  if (kind === SignedFileKind.MODULE) return isModulePayload(payload);
  return isLicensePayload(payload);
}

/**
 * Reads a signed license, module or USB key file. Only a file signed with the
 * vendor's private key passes; a changed byte breaks the signature (23.12).
 */
export function readSignedFile<T>(
  text: string,
  kind: SignedFileKind,
  publicKeyPem: string
): SignedFileResult<T> {
  const envelope = parseEnvelope(text.trim());
  if (!envelope) return { ok: false, reason: 'unreadable' };
  if (envelope.kind !== kind) return { ok: false, reason: 'kind' };
  const data = Buffer.from(envelope.data, 'base64');
  let isSigned = false;
  try {
    isSigned = verify(
      null,
      data,
      createPublicKey(publicKeyPem),
      Buffer.from(envelope.signature, 'base64')
    );
  } catch {
    isSigned = false;
  }
  if (!isSigned) return { ok: false, reason: 'signature' };
  let payload: unknown;
  try {
    payload = JSON.parse(data.toString('utf8'));
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
  if (!isValidPayload(kind, payload))
    return { ok: false, reason: 'unreadable' };
  return { ok: true, payload: payload as T };
}

/** A null end date never passes. */
export const isPastDate = (value: string | null, now = Date.now()): boolean =>
  value !== null && Date.parse(value) < now;
