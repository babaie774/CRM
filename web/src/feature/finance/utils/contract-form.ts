import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

import type { Contract, SaveContractInput } from '../hooks/types';

export interface LineRow {
  key: number;
  description: string;
  quantity: string;
  unitPrice: string;
  discount: string;
  taxRate: string;
}

export const emptyLine = (key: number): LineRow => ({
  key,
  description: '',
  quantity: '1',
  unitPrice: '',
  discount: '0',
  taxRate: '',
});

const toNumber = (value: string): number =>
  Number(value.replace(/[^\d.]/g, '')) || 0;

export const linesOf = (contract: Contract | null): LineRow[] =>
  contract?.lines.length
    ? contract.lines.map((line, index) => ({
        key: index + 1,
        description: line.description,
        quantity: String(line.quantity),
        unitPrice: String(rialsToTomans(line.unitPrice)),
        discount: String(rialsToTomans(line.discountAmount)),
        taxRate: line.taxRate === null ? '' : String(line.taxRate),
      }))
    : [emptyLine(1)];

/** Preview only; the server computes the real amount of each period. */
export const previewPeriodRials = (lines: LineRow[]): number =>
  lines.reduce((sum, line) => {
    const net = Math.max(
      0,
      tomansToRials(toNumber(line.unitPrice)) * toNumber(line.quantity) -
        tomansToRials(toNumber(line.discount))
    );
    return sum + Math.round(net * (1 + toNumber(line.taxRate) / 100));
  }, 0);

export const toLinesInput = (lines: LineRow[]): SaveContractInput['lines'] =>
  lines
    .filter(line => line.description.trim())
    .map(line => ({
      description: line.description.trim(),
      quantity: toNumber(line.quantity),
      unitPrice: tomansToRials(toNumber(line.unitPrice)),
      discountAmount: tomansToRials(toNumber(line.discount)),
      taxRate: line.taxRate.trim() ? toNumber(line.taxRate) : null,
    }));
