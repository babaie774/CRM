import { MonitoredService, ServiceState } from '../enum';
import { ServiceCounts } from '../interface';

import { fillSlots, serviceState } from './service-state.util';

const counts = (values: Partial<ServiceCounts>): ServiceCounts => ({
  service: MonitoredService.SMS,
  isConfigured: true,
  total: 0,
  failed: 0,
  lastError: null,
  lastFailedAt: null,
  lastOkAt: null,
  ...values,
});

describe('serviceState', () => {
  it('is not set when the business has no such service and no calls', () => {
    expect(serviceState(counts({ isConfigured: false }))).toBe(
      ServiceState.NOT_SET
    );
  });

  it('is ok with no failures', () => {
    expect(serviceState(counts({ total: 10 }))).toBe(ServiceState.OK);
  });

  it('warns on a few failures', () => {
    expect(serviceState(counts({ total: 10, failed: 2 }))).toBe(
      ServiceState.WARNING
    );
  });

  it('fails when most calls fail', () => {
    expect(serviceState(counts({ total: 4, failed: 3 }))).toBe(
      ServiceState.FAILING
    );
  });
});

describe('fillSlots', () => {
  it('fills each slot', () => {
    expect(fillSlots('{a} and {b}', { a: '1', b: '2' })).toBe('1 and 2');
  });
});
