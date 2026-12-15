import { TenantOwnerSetupPort } from '@modules/identity/use-case/port';
import { TenantAdminPort } from '@modules/tenant/use-case/port';

import { LicenseService } from './license.service';
import { OnPremSetupService } from './onprem-setup.service';

const INPUT = {
  name: ' Test Clinic ',
  slug: 'clinic1',
  ownerFullName: 'Owner',
  ownerPhone: '09123334444',
  ownerPassword: 'Onprem-pass-123',
  licenseText: null as string | null,
};

function build(existing: number) {
  const tenants = {
    countTenants: jest.fn().mockResolvedValue(existing),
    createTenant: jest.fn().mockResolvedValue({ id: 't1' }),
  };
  const owners = { createOwner: jest.fn().mockResolvedValue({ userId: 'u1' }) };
  const licenses = {
    uploadLicense: jest
      .fn()
      .mockResolvedValue({ license: { licenseId: 'l1' } }),
  };
  const service = new OnPremSetupService(
    tenants as unknown as TenantAdminPort,
    owners as unknown as TenantOwnerSetupPort,
    licenses as unknown as LicenseService
  );
  return { service, tenants, owners, licenses };
}

describe('OnPremSetupService', () => {
  it('changes nothing once a business exists', async () => {
    const t = build(1);
    await expect(t.service.ensureOrganization(INPUT)).resolves.toBe(
      'already-set-up'
    );
    expect(t.tenants.createTenant).not.toHaveBeenCalled();
    expect(t.owners.createOwner).not.toHaveBeenCalled();
  });

  it('creates the business and its owner, without a license', async () => {
    const t = build(0);
    await expect(t.service.ensureOrganization(INPUT)).resolves.toBe('created');
    expect(t.tenants.createTenant).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Test Clinic', slug: 'clinic1' })
    );
    expect(t.owners.createOwner).toHaveBeenCalledWith(
      expect.objectContaining({ tenantId: 't1', phone: '09123334444' })
    );
    expect(t.licenses.uploadLicense).not.toHaveBeenCalled();
  });

  it('applies the license file as the new owner', async () => {
    const t = build(0);
    await t.service.ensureOrganization({ ...INPUT, licenseText: '{}' });
    expect(t.licenses.uploadLicense).toHaveBeenCalledWith('{}', {
      tenantId: 't1',
      userId: 'u1',
    });
  });
});
