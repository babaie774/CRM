import {
  badRequestResponse,
  describeEndpoint,
  forbiddenResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

export const installationEndpoint = () =>
  describeEndpoint(
    'Kind of installation',
    "Public. 'cloud' on the vendor's cloud, 'onprem' on a customer's own server (23.08), so the panel shows only the screens of this kind.",
    [okResponse('The kind of installation.')]
  );

export const licenseStatusEndpoint = () =>
  describeEndpoint(
    'License status',
    "OWNER and MANAGER, on a customer's own server only (23.13). Whether the license is valid and why not, this server's fingerprint, the license's limits and modules, and the activated modules.",
    [okResponse('The status.'), forbiddenResponse()]
  );

export const uploadLicenseEndpoint = () =>
  describeEndpoint(
    'Upload the license',
    'OWNER only. A license file signed by the vendor, for this server and not past its end date. Its modules and limits are applied to the business at once.',
    [
      okResponse('Saved; the new status.'),
      badRequestResponse(
        'Unreadable, not signed by the vendor, for another server or expired.'
      ),
      forbiddenResponse(),
    ]
  );

export const activateModuleEndpoint = () =>
  describeEndpoint(
    'Activate a module',
    'OWNER only. A module activation file signed by the vendor for the current license (23.12). The module opens with its screens; turning a module off never deletes its data (23.08).',
    [
      okResponse('Activated; the new status.'),
      badRequestResponse(
        'Unreadable, unsigned, for another license or expired.'
      ),
      forbiddenResponse(),
    ]
  );
