import { RoleType } from '@modules/base/auth/domain/enum';

import { decidesStep, roleAllowed } from './role-access.util';

describe('role access util', () => {
  it('lets the owner and listed roles in', () => {
    expect(roleAllowed([], RoleType.AGENT)).toBe(true);
    expect(roleAllowed([RoleType.MANAGER], RoleType.AGENT)).toBe(false);
    expect(roleAllowed([RoleType.MANAGER], RoleType.OWNER)).toBe(true);
  });

  it('matches approval steps by user or role', () => {
    const manager = { userId: 'm', role: RoleType.MANAGER };
    const owner = { userId: 'o', role: RoleType.OWNER };
    expect(
      decidesStep({ label: 's', role: RoleType.MANAGER, userId: null }, owner)
    ).toBe(true);
    expect(
      decidesStep({ label: 's', role: RoleType.OWNER, userId: null }, manager)
    ).toBe(false);
    expect(decidesStep({ label: 's', role: null, userId: 'm' }, manager)).toBe(
      true
    );
    expect(decidesStep({ label: 's', role: null, userId: 'x' }, owner)).toBe(
      false
    );
  });
});
