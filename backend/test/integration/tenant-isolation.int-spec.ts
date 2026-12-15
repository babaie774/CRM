import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import { PackageKey } from '@modules/base/auth/domain/enum';
import { buildSwaggerDocument } from '@modules/base/swagger/infra/config';
import { PlatformStaffSeedService } from '@modules/identity/use-case/service';

import { NestFastifyApplication } from '@nestjs/platform-fastify';
import { OpenAPIObject } from '@nestjs/swagger';

import { createTestApp, TestClient } from './test-app';

/**
 * Two businesses on one database. Business A fills in data with a unique
 * marker; business B then calls every GET route of the API (from the Swagger
 * document), with A's ids in every path and id query parameter. No answer
 * to B may hold A's marker or ids (multi-tenancy rule 3.5).
 */

const RUN = `${Date.now()}`.slice(-7);
const MARKER = `LeakCheck${RUN}`;
const ADMIN_PHONE = '09129990001';
const PASSWORD = 'Isolation-pass-123';
const TODAY = new Date().toISOString().slice(0, 10);
const FROM = '2020-01-01';
const PATH_PARAMS = /\{[a-zA-Z]+\}/g;
const HAS_PATH_PARAM = /\{[a-zA-Z]+\}/;
const SKIP_PREFIXES = ['/public/', '/portal/', '/auth/', '/health', '/pay/'];

interface Created {
  id: string;
}

interface Operation {
  parameters?: {
    name: string;
    in: string;
    required?: boolean;
    schema?: { type?: string; format?: string; enum?: string[] };
  }[];
}

async function signIn(
  app: NestFastifyApplication,
  tenantSlug: string | undefined,
  phone: string
): Promise<TestClient> {
  const client = new TestClient(app);
  await client.must('POST', '/auth/login', {
    ...(tenantSlug ? { tenantSlug } : {}),
    phone,
    password: PASSWORD,
  });
  return client;
}

async function makeTenant(
  admin: TestClient,
  planId: string,
  slug: string,
  phone: string
): Promise<void> {
  await admin.must('POST', '/vendor/customers', {
    name: `Isolation ${slug}`,
    slug,
    contactPhone: phone,
    planId,
    trialDays: 30,
    ownerFullName: `Owner ${slug}`,
    ownerPhone: phone,
    ownerPassword: PASSWORD,
  });
}

/** Creates A's data; each step is optional so one module's rules do not stop the rest. */
async function fillTenant(a: TestClient): Promise<string[]> {
  const ids: string[] = [];
  const keep = async (method: string, path: string, body: unknown) => {
    const reply = await a.send(method, path, body);
    const id = (reply.data as Created | null)?.id;
    if (reply.status < 300 && id) ids.push(id);
    return id;
  };
  const contactId = await keep('POST', '/contacts', {
    type: 'person',
    name: `${MARKER} Customer`,
    phones: [`0935${RUN}`],
  });
  if (!contactId) throw new Error('A could not create a contact');
  const referrerId = await keep('POST', '/contacts', {
    type: 'organization',
    name: `${MARKER} Agency`,
    phones: [`0936${RUN}`],
  });
  await keep('POST', '/leads', {
    name: `${MARKER} Lead`,
    phone: `0937${RUN}`,
    referrerContactId: referrerId,
    utm: { source: 'instagram', campaign: `leak${RUN}` },
  });
  const productId = await keep('POST', '/products', {
    name: `${MARKER} Product`,
    unitPrice: 1_000_000,
    taxRate: 0,
  });
  const invoiceId = await keep('POST', '/invoices', {
    kind: 'invoice',
    contactId,
    issueDate: TODAY,
    items: [{ productId, quantity: 1 }],
  });
  if (invoiceId) {
    await a.send('POST', `/invoices/${invoiceId}/issue`);
    await keep('POST', '/payments', {
      contactId,
      direction: 'receipt',
      amount: 1_000_000,
      method: 'card',
      paidAt: new Date().toISOString(),
      allocations: [{ invoiceId, amount: 1_000_000 }],
    });
  }
  await keep('POST', '/tickets', { subject: `${MARKER} Ticket`, contactId });
  await keep('POST', '/tasks', {
    title: `${MARKER} Task`,
    dueAt: new Date().toISOString(),
    contactId,
  });
  await keep('POST', '/deals', { title: `${MARKER} Deal`, contactId });
  await keep('POST', '/campaigns', {
    name: `${MARKER} Campaign`,
    channel: 'instagram',
    utmCampaign: `leak${RUN}`,
  });
  await keep('POST', '/activities', {
    type: 'note',
    contactId,
    body: `${MARKER} Note`,
  });
  return ids;
}

/** Every GET route as concrete URLs, with A's ids in path and id params. */
function readUrls(doc: OpenAPIObject, ids: string[]): string[] {
  const urls: string[] = [];
  for (const [rawPath, item] of Object.entries(doc.paths)) {
    const path = rawPath.replace(/^\/api/, '');
    if (SKIP_PREFIXES.some(prefix => path.startsWith(prefix))) continue;
    const operation = (item as { get?: Operation }).get;
    if (!operation) continue;
    const query = new URLSearchParams();
    for (const param of operation.parameters ?? []) {
      if (param.in !== 'query') continue;
      const schema = param.schema ?? {};
      if (schema.enum?.length) query.set(param.name, schema.enum[0]);
      else if (/from|since|start/i.test(param.name))
        query.set(param.name, FROM);
      else if (/to$|until|end/i.test(param.name)) query.set(param.name, TODAY);
      else if (schema.format === 'date') query.set(param.name, TODAY);
      else if (/Id$/.test(param.name)) query.set(param.name, ids[0]);
      else if (param.name === 'search' || param.name === 'q')
        query.set(param.name, MARKER);
      else if (param.required && schema.type === 'string')
        query.set(param.name, MARKER);
    }
    const suffix = query.size ? `?${query.toString()}` : '';
    if (!HAS_PATH_PARAM.test(path)) {
      urls.push(`${path}${suffix}`);
      continue;
    }
    for (const id of ids)
      urls.push(`${path.replace(PATH_PARAMS, id)}${suffix}`);
  }
  return urls;
}

describe('tenant isolation (integration)', () => {
  let app: NestFastifyApplication;
  let a: TestClient;
  let b: TestClient;
  let aIds: string[];
  let doc: OpenAPIObject;

  before(async () => {
    app = await createTestApp();
    await app.get(PlatformStaffSeedService).ensureAdmin(ADMIN_PHONE, PASSWORD);
    const admin = await signIn(app, undefined, ADMIN_PHONE);
    const plan = await admin.must<Created>('POST', '/vendor/plans', {
      code: `iso${RUN}`,
      name: `Isolation ${RUN}`,
      packages: Object.values(PackageKey),
      maxUsers: 10,
      maxStorageMb: 100,
      maxSmsPerMonth: 100,
      monthlyPrice: 0,
      yearlyPrice: 0,
      trialDays: 30,
    });
    await makeTenant(admin, plan.id, `isoa${RUN}`, `0921${RUN}`);
    await makeTenant(admin, plan.id, `isob${RUN}`, `0922${RUN}`);
    a = await signIn(app, `isoa${RUN}`, `0921${RUN}`);
    b = await signIn(app, `isob${RUN}`, `0922${RUN}`);
    aIds = await fillTenant(a);
    doc = buildSwaggerDocument(app);
  });

  after(async () => {
    await app?.close();
  });

  it('A really has the data the checks look for', () => {
    assert.ok(aIds.length >= 5, `A made only ${aIds.length} records`);
  });

  it("no GET route shows B any of A's data", async () => {
    const leaks: string[] = [];
    const urls = readUrls(doc, aIds);
    let answered = 0;
    for (const url of urls) {
      const reply = await b.send('GET', url);
      if (reply.status < 300) answered += 1;
      if (reply.status >= 500) leaks.push(`${url} -> ${reply.status}`);
      if (reply.status >= 300) continue;
      const hits = [MARKER, ...aIds].filter(value =>
        reply.body.includes(value)
      );
      if (hits.length) leaks.push(`${url} shows ${hits.join(', ')}`);
    }
    assert.ok(urls.length > 100, `only ${urls.length} routes checked`);
    assert.ok(answered > 100, `only ${answered} routes answered B`);
    assert.deepEqual(leaks, []);
  });

  it('the same sweep finds A data for A, so it can see a leak', async () => {
    let found = 0;
    for (const url of readUrls(doc, aIds)) {
      const reply = await a.send('GET', url);
      if (reply.status < 300 && reply.body.includes(MARKER)) found += 1;
    }
    assert.ok(found >= 10, `the sweep found A's marker only ${found} times`);
  });

  it("B cannot change or attach to A's records", async () => {
    const [contactId] = aIds;
    const attempts: [string, string, unknown][] = [
      ['PUT', `/contacts/${contactId}`, { type: 'person', name: 'taken' }],
      ['DELETE', `/contacts/${contactId}`, undefined],
      ['POST', '/tasks', { title: 'x', dueAt: TODAY, contactId }],
      ['POST', '/tickets', { subject: 'x', contactId }],
      ['POST', '/deals', { title: 'x', contactId }],
      [
        'POST',
        '/invoices',
        { kind: 'invoice', contactId, issueDate: TODAY, items: [] },
      ],
    ];
    for (const [method, path, body] of attempts) {
      const reply = await b.send(method, path, body);
      assert.ok(reply.status >= 300, `${method} ${path} -> ${reply.status}`);
    }
  });
});
