import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { PackageKey } from '../auth/auth.api';
import { PROFILE_QUERY_KEY } from '../auth/auth.api';
import { apiGet, apiSend, apiUpload, apiUrl } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Cloud, or a customer's own server (23.08, 23.12–23.14, 16.08, 16.14). */
export type DeploymentMode = 'cloud' | 'onprem';
export type LicenseBindingKind = 'machine' | 'usb';

export interface LicenseInfo {
  licenseId: string;
  customer: string;
  issuedAt: string;
  expiresAt: string | null;
  maxUsers: number;
  maxStorageMb: number;
  maxSmsPerMonth: number;
  modules: PackageKey[];
  binding: LicenseBindingKind;
  uploadedAt: string;
}

export interface ModuleActivation {
  id: string;
  module: PackageKey;
  expiresAt: string | null;
  isExpired: boolean;
  uploadedAt: string;
}

export interface LicenseStatus {
  mode: DeploymentMode;
  isValid: boolean;
  problem: string | null;
  serverFingerprint: string | null;
  license: LicenseInfo | null;
  activations: ModuleActivation[];
  modules: PackageKey[];
}

export interface OrgExport {
  id: string;
  fileName: string;
  size: number;
  rows: number;
  files: number;
}

export interface OrgExportInput {
  password: string;
  passphrase: string;
}

export interface UploadedImport {
  id: string;
  size: number;
}

export interface ImportTable {
  table: string;
  incoming: number;
  current: number;
  isIgnored: boolean;
}

export interface ImportPreview {
  sourceName: string;
  sourceSlug: string;
  exportedAt: string;
  targetSlug: string;
  tables: ImportTable[];
  files: number;
  activeUsers: number;
  maxUsers: number;
  canApply: boolean;
}

export interface ApplyImportInput {
  id: string;
  passphrase: string;
  password: string;
  confirmSlug: string;
}

export const INSTALLATION_AREA = 'installation';
const INSTALLATION_STALE_MS = Infinity;

/** Public and the same for every business on the server, so not tenant-scoped. */
export const useInstallationQuery = () =>
  useQuery({
    queryKey: [INSTALLATION_AREA],
    queryFn: () => apiGet<{ mode: DeploymentMode }>('/installation'),
    staleTime: INSTALLATION_STALE_MS,
  });

/** Owners and managers only, on a customer's server only. */
export const useLicenseStatusQuery = (isEnabled = true) =>
  useTenantQuery(
    [INSTALLATION_AREA, 'license'],
    () => apiGet<LicenseStatus>('/license'),
    { isEnabled }
  );

const useLicenseMutation = (
  send: (content: string) => Promise<LicenseStatus>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: async () => {
      await invalidateAreas(client, [INSTALLATION_AREA]);
      // The license changes the business's modules, which the profile carries.
      await client.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
};

export const useUploadLicenseMutation = () =>
  useLicenseMutation(content =>
    apiSend<LicenseStatus>('PUT', '/license', { content })
  );

export const useActivateModuleMutation = () =>
  useLicenseMutation(content =>
    apiSend<LicenseStatus>('POST', '/license/modules', { content })
  );

export const useCreateOrgExportMutation = () =>
  useMutation({
    mutationFn: (input: OrgExportInput) =>
      apiSend<OrgExport>('POST', '/org-transfer/exports', input),
  });

export const orgExportDownloadUrl = (id: string): string =>
  apiUrl(`/org-transfer/exports/${id}/download`);

export const useUploadOrgImportMutation = () =>
  useMutation({
    mutationFn: (file: File) =>
      apiUpload<UploadedImport>('/org-transfer/imports', file),
  });

export const usePreviewOrgImportMutation = () =>
  useMutation({
    mutationFn: (input: { id: string; passphrase: string }) =>
      apiSend<ImportPreview>(
        'POST',
        `/org-transfer/imports/${input.id}/preview`,
        { passphrase: input.passphrase }
      ),
  });

/** Replaces all of the business's data; every session ends, so the caller signs in again. */
export const useApplyOrgImportMutation = () =>
  useMutation({
    mutationFn: ({ id, ...body }: ApplyImportInput) =>
      apiSend<null>('POST', `/org-transfer/imports/${id}/apply`, body),
  });
