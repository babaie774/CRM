import { CallListKind } from '../../domain/enum';

/** The first call list of the call center setup (11.13). */
export const CALL_LIST_SAMPLE = {
  name: 'لیست تماس فروش تلفنی',
  kind: CallListKind.RAW,
  fields: [
    { key: 'product', label: 'محصول مورد علاقه', isRequired: false },
    { key: 'budget', label: 'بودجه تقریبی', isRequired: false },
  ],
  lockMinutes: 30,
  isAssignToCaller: true,
};
