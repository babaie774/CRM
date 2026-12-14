import { createHmac } from 'node:crypto';

import {
  mapMetaLead,
  metaSignatureMatches,
  parseMarketplaceLeads,
  parseMetaLeadRefs,
  secretMatches,
} from './lead-source-payload.util';

describe('lead source payloads', () => {
  it('checks the Meta signature on the raw body', () => {
    const raw = Buffer.from('{"entry":[]}');
    const sign = `sha256=${createHmac('sha256', 'app-secret').update(raw).digest('hex')}`;
    expect(metaSignatureMatches(raw, sign, 'app-secret')).toBe(true);
    expect(metaSignatureMatches(raw, sign, 'other')).toBe(false);
    expect(metaSignatureMatches(raw, 'sha256=00', 'app-secret')).toBe(false);
    expect(metaSignatureMatches(undefined, sign, 'app-secret')).toBe(false);
  });

  it('compares shared secrets', () => {
    expect(secretMatches('abc', 'abc')).toBe(true);
    expect(secretMatches('abd', 'abc')).toBe(false);
    expect(secretMatches(undefined, 'abc')).toBe(false);
  });

  it('reads leadgen changes and the Graph lead fields', () => {
    const refs = parseMetaLeadRefs({
      entry: [
        {
          changes: [
            { field: 'feed', value: {} },
            { field: 'leadgen', value: { leadgen_id: '123', form_id: '9' } },
          ],
        },
      ],
    });
    expect(refs).toEqual([{ leadgenId: '123', formId: '9', adId: null }]);
    const lead = mapMetaLead(refs[0], {
      ad_name: 'Winter ad',
      field_data: [
        { name: 'first_name', values: ['Ali'] },
        { name: 'last_name', values: ['Ahmadi'] },
        { name: 'phone_number', values: ['+989121234567'] },
      ],
    });
    expect(lead).toMatchObject({
      externalId: '123',
      name: 'Ali Ahmadi',
      phone: '+989121234567',
      topic: 'Winter ad',
    });
  });

  it('reads one or many marketplace leads and skips ones without an id', () => {
    expect(
      parseMarketplaceLeads({ id: 'c1', phone: '0912', post_title: 'Flat' })[0]
    ).toMatchObject({ externalId: 'c1', phone: '0912', topic: 'Flat' });
    expect(
      parseMarketplaceLeads({ leads: [{ externalId: 'a' }, { name: 'x' }] })
    ).toHaveLength(1);
  });
});
