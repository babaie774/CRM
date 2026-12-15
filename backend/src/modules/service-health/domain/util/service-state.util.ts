import { FAILING_MIN_COUNT, FAILING_RATIO } from '../constant';
import { ServiceState } from '../enum';
import { ServiceCounts } from '../interface';

/** Failing when most calls failed, warning on any failure (16.10). */
export const serviceState = (counts: ServiceCounts): ServiceState => {
  if (!counts.isConfigured && counts.total === 0) return ServiceState.NOT_SET;
  if (counts.failed === 0) return ServiceState.OK;
  const isMostlyFailing =
    counts.failed >= FAILING_MIN_COUNT &&
    counts.failed / Math.max(counts.total, 1) >= FAILING_RATIO;
  return isMostlyFailing ? ServiceState.FAILING : ServiceState.WARNING;
};

/** Puts values into {name} slots of a message. */
export const fillSlots = (
  text: string,
  values: Record<string, string>
): string =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, value),
    text
  );
