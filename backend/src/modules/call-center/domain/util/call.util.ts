import { MS_IN_SECOND } from '../constant/call-center.constants';
import { CallDirection } from '../enum';

/** Whole seconds between two times; null when either is missing. */
export const secondsBetween = (
  from: Date | null,
  to: Date | null
): number | null =>
  from && to
    ? Math.max(0, Math.round((to.getTime() - from.getTime()) / MS_IN_SECOND))
    : null;

/** The customer's side of a call: who called in, or who was called. */
export const customerSide = (
  direction: CallDirection,
  from: string,
  to: string
): string => (direction === CallDirection.INBOUND ? from : to);
