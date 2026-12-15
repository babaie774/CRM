import { TaxSubject } from '../enum';
import { TaxPayload, TaxPayloadInput } from '../interface/tax.interface';

/** inty: 1 with the buyer's details, 2 without (an unnamed buyer). */
const TYPE_WITH_BUYER = 1;
const TYPE_WITHOUT_BUYER = 2;
/** inp: 1 is the sales pattern. */
const SALES_PATTERN = 1;
/** ins: 1 original, 3 cancellation. */
const SUBJECT_CODE: Record<TaxSubject, number> = {
  [TaxSubject.ORIGINAL]: 1,
  [TaxSubject.CANCELLATION]: 3,
};
/** tob: 1 a person, 2 a company. */
const BUYER_PERSON = 1;
const BUYER_COMPANY = 2;
/** setm: 1 cash, 2 credit, 3 both. */
const SETTLE_CASH = 1;
const SETTLE_CREDIT = 2;
const SETTLE_BOTH = 3;
const INTERNAL_NUMBER_WIDTH = 10;

const settlementOf = (total: number, paid: number): number => {
  if (paid >= total) return SETTLE_CASH;
  return paid > 0 ? SETTLE_BOTH : SETTLE_CREDIT;
};

/**
 * Builds the tax system's invoice from a CRM invoice (18.18). Amounts are
 * rials, as the tax system expects; the bridge signs and sends it.
 */
export const buildTaxPayload = (input: TaxPayloadInput): TaxPayload => {
  const { invoice, buyer, seller } = input;
  const body = invoice.lines.map(line => {
    const gross = Math.round(line.quantity * line.unitPrice);
    return {
      sstid: seller.serviceId,
      sstt: line.description,
      am: line.quantity,
      fee: line.unitPrice,
      prdis: gross,
      dis: line.discountAmount,
      adis: gross - line.discountAmount,
      vra: line.taxRate,
      vam: line.taxAmount,
      tsstam: line.lineTotal,
    };
  });
  const sum = (key: 'prdis' | 'dis' | 'adis' | 'vam'): number =>
    body.reduce((total, line) => total + line[key], 0);
  const hasBuyer = Boolean(buyer.nationalId);
  const paid = Math.min(invoice.paidTotal, invoice.total);
  return {
    header: {
      taxid: input.taxId,
      indatim: invoice.issuedAt.getTime(),
      inty: hasBuyer ? TYPE_WITH_BUYER : TYPE_WITHOUT_BUYER,
      inno: String(invoice.number).padStart(INTERNAL_NUMBER_WIDTH, '0'),
      irtaxid: input.referenceTaxId,
      inp: SALES_PATTERN,
      ins: SUBJECT_CODE[input.subject],
      tins: seller.economicCode,
      tob: buyer.isOrganization ? BUYER_COMPANY : BUYER_PERSON,
      bid: hasBuyer ? buyer.nationalId : null,
      tinb: hasBuyer ? buyer.nationalId : null,
      tprdis: sum('prdis'),
      tdis: sum('dis'),
      tadis: sum('adis'),
      tvam: sum('vam'),
      todam: 0,
      tbill: invoice.total,
      setm: settlementOf(invoice.total, paid),
      cap: paid,
      insp: invoice.total - paid,
    },
    body,
    payments: [],
  };
};
