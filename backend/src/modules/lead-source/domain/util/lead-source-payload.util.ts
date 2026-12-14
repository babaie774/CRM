import { createHmac, timingSafeEqual } from 'node:crypto';

import {
  LEAD_SOURCE_BATCH_MAX,
  LEAD_SOURCE_EXTERNAL_ID_MAX_LENGTH,
  LEAD_SOURCE_TEXT_MAX_LENGTH,
  META_SIGNATURE_PREFIX,
} from '../constant';

/** A lead from any source, before it becomes a CRM lead. */
export interface IncomingLead {
  externalId: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  /** The ad, post or form it answered. */
  topic: string | null;
  message: string | null;
}

/** One Meta leadgen change: the lead is read from the Graph API by id. */
export interface MetaLeadRef {
  leadgenId: string;
  formId: string | null;
  adId: string | null;
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const text = (value: unknown, max = LEAD_SOURCE_TEXT_MAX_LENGTH) =>
  typeof value === 'string' && value.trim()
    ? value.trim().slice(0, max)
    : typeof value === 'number'
      ? String(value)
      : null;

const same = (given: Buffer, expected: Buffer) =>
  given.length === expected.length && timingSafeEqual(given, expected);

/** Constant-time check of a shared secret header. */
export const secretMatches = (
  given: string | undefined,
  expected: string | undefined
): boolean =>
  Boolean(given && expected) &&
  same(Buffer.from(String(given)), Buffer.from(String(expected)));

/** Meta signs the raw body with the app secret: sha256=<hex>. */
export const metaSignatureMatches = (
  rawBody: Buffer | undefined,
  header: string | undefined,
  appSecret: string | undefined
): boolean => {
  if (!rawBody || !header || !appSecret) return false;
  if (!header.startsWith(META_SIGNATURE_PREFIX)) return false;
  const expected = createHmac('sha256', appSecret).update(rawBody).digest();
  const given = Buffer.from(header.slice(META_SIGNATURE_PREFIX.length), 'hex');
  return same(given, expected);
};

/** entry[].changes[] with field "leadgen", as Meta posts them. */
export const parseMetaLeadRefs = (body: unknown): MetaLeadRef[] => {
  if (!isObject(body) || !Array.isArray(body.entry)) return [];
  const refs: MetaLeadRef[] = [];
  for (const entry of body.entry) {
    if (!isObject(entry) || !Array.isArray(entry.changes)) continue;
    for (const change of entry.changes) {
      if (!isObject(change) || change.field !== 'leadgen') continue;
      const value = isObject(change.value) ? change.value : {};
      const leadgenId = text(
        value.leadgen_id,
        LEAD_SOURCE_EXTERNAL_ID_MAX_LENGTH
      );
      if (!leadgenId) continue;
      refs.push({
        leadgenId,
        formId: text(value.form_id),
        adId: text(value.ad_id),
      });
    }
  }
  return refs.slice(0, LEAD_SOURCE_BATCH_MAX);
};

const NAME_FIELDS = ['full_name', 'name'];
const PHONE_FIELDS = ['phone_number', 'phone', 'mobile'];

/** field_data of a Graph API lead: [{ name, values: [] }]. */
export const mapMetaLead = (ref: MetaLeadRef, lead: unknown): IncomingLead => {
  const fields = new Map<string, string>();
  const data =
    isObject(lead) && Array.isArray(lead.field_data) ? lead.field_data : [];
  for (const field of data) {
    if (!isObject(field) || typeof field.name !== 'string') continue;
    const first = Array.isArray(field.values) ? text(field.values[0]) : null;
    if (first) fields.set(field.name.toLowerCase(), first);
  }
  const pick = (names: string[]) =>
    names.map(name => fields.get(name)).find(Boolean) ?? null;
  const split = [fields.get('first_name'), fields.get('last_name')]
    .filter(Boolean)
    .join(' ');
  return {
    externalId: ref.leadgenId,
    name: pick(NAME_FIELDS) ?? (split || null),
    phone: pick(PHONE_FIELDS),
    email: fields.get('email') ?? null,
    city: fields.get('city') ?? null,
    topic: isObject(lead) ? (text(lead.ad_name) ?? text(lead.form_name)) : null,
    message: null,
  };
};

/**
 * The JSON a Divar, Sheypoor or other bridge posts: one lead or { leads: [] }.
 * Names follow the marketplaces' own words where they differ.
 */
export const parseMarketplaceLeads = (body: unknown): IncomingLead[] => {
  const items =
    isObject(body) && Array.isArray(body.leads) ? body.leads : [body];
  const leads: IncomingLead[] = [];
  for (const item of items.slice(0, LEAD_SOURCE_BATCH_MAX)) {
    if (!isObject(item)) continue;
    const externalId = text(
      item.externalId ?? item.id ?? item.conversation_id ?? item.message_id,
      LEAD_SOURCE_EXTERNAL_ID_MAX_LENGTH
    );
    if (!externalId) continue;
    leads.push({
      externalId,
      name: text(item.name ?? item.sender_name),
      phone: text(item.phone ?? item.phone_number ?? item.mobile),
      email: text(item.email),
      city: text(item.city),
      topic: text(item.postTitle ?? item.post_title ?? item.title),
      message: text(item.message ?? item.text),
    });
  }
  return leads;
};
