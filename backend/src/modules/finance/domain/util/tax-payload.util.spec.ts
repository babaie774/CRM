import { TaxSubject } from '../enum';

import { buildTaxPayload } from './tax-payload.util';

const invoice = {
  number: 25,
  issuedAt: new Date('2026-12-14T08:00:00Z'),
  total: 2_180_000,
  paidTotal: 1_000_000,
  lines: [
    {
      description: 'Consulting',
      quantity: 2,
      unitPrice: 1_000_000,
      discountAmount: 0,
      taxRate: 10,
      taxAmount: 200_000,
      lineTotal: 2_200_000,
    },
  ],
};

describe('buildTaxPayload', () => {
  it('fills header totals and lines', () => {
    const payload = buildTaxPayload({
      taxId: 'A11216049B1000000000197',
      subject: TaxSubject.ORIGINAL,
      referenceTaxId: null,
      invoice,
      seller: { economicCode: '10100000000', serviceId: '2330000000000' },
      buyer: { isOrganization: false, nationalId: '0012345678' },
    });
    expect(payload.header).toMatchObject({
      inty: 1,
      ins: 1,
      inno: '0000000025',
      tprdis: 2_000_000,
      tvam: 200_000,
      setm: 3,
      cap: 1_000_000,
      insp: 1_180_000,
      bid: '0012345678',
    });
    expect(payload.body[0]).toMatchObject({
      am: 2,
      fee: 1_000_000,
      vam: 200_000,
    });
  });

  it('sends an unnamed buyer and a cancellation', () => {
    const payload = buildTaxPayload({
      taxId: 'X',
      subject: TaxSubject.CANCELLATION,
      referenceTaxId: 'ORIGINAL',
      invoice: { ...invoice, paidTotal: 0 },
      seller: { economicCode: '1', serviceId: '2' },
      buyer: { isOrganization: true, nationalId: null },
    });
    expect(payload.header).toMatchObject({
      inty: 2,
      ins: 3,
      irtaxid: 'ORIGINAL',
      tob: 2,
      bid: null,
      setm: 2,
    });
  });
});
