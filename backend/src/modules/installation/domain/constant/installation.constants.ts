/** What a signed file is: the license itself, or one module's activation (23.12, 23.13). */
export enum SignedFileKind {
  LICENSE = 'license',
  MODULE = 'module',
  USB_KEY = 'usb-key',
}

/** How a license is tied to one server. */
export enum LicenseBinding {
  MACHINE = 'machine',
  USB = 'usb',
}

/** A signed file is a small JSON text; anything larger is not one. */
export const SIGNED_FILE_MAX_LENGTH = 20_000;

/** Paths that still answer while the license is missing or invalid. */
export const LICENSE_FREE_PATH_PREFIXES = [
  '/api/auth/',
  '/api/license',
  '/api/installation',
  '/api/health',
  '/api/localization',
  '/api/tenants/current',
];

/** The status is read again after this long, so a pulled USB key shows soon. */
export const LICENSE_STATUS_CACHE_MS = 60_000;

/** Salt for the server fingerprint, so it is not the raw machine id. */
export const FINGERPRINT_SALT = 'crm-license-v1';
