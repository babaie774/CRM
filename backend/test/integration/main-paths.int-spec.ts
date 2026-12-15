import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import { PackageKey } from '@modules/base/auth/domain/enum';
import { PlatformStaffSeedService } from '@modules/identity/use-case/service';

import { NestFastifyApplication } from '@nestjs/platform-fastify';

import { createTestApp, TestClient } from './test-app';

/**
 * The paths a business uses every day, end to end through the real API and
 * database (16.16): sign in, lead to customer, deal, call, task, invoice and
 * payment, appointment, clinic visit and education case. CI runs it before
 * an image is built, so a broken main path never ships.
 */

const RUN = `${Date.now()}`.slice(-7);
const ADMIN_PHONE = '09129990002';
const OWNER_PHONE = `0923${RUN}`;
const PASSWORD = 'Main-paths-pass-123';
const SLUG = `main${RUN}`;
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const PRICE = 5_000_000;

interface Created {
  id: string;
}

interface Profile {
  userId: string;
  tenantId: string;
}

interface Invoice {
  id: string;
  status: string;
}

interface Task {
  id: string;
  status: string;
}

const signIn = async (
  app: NestFastifyApplication,
  tenantSlug: string | undefined,
  phone: string
): Promise<TestClient> => {
  const client = new TestClient(app);
  await client.must('POST', '/auth/login', {
    ...(tenantSlug ? { tenantSlug } : {}),
    phone,
    password: PASSWORD,
  });
  return client;
};

describe('main paths (16.16)', () => {
  let app: NestFastifyApplication;
  let owner: TestClient;
  let me: Profile;
  let contactId: string;

  before(async () => {
    app = await createTestApp();
    await app.get(PlatformStaffSeedService).ensureAdmin(ADMIN_PHONE, PASSWORD);
    const admin = await signIn(app, undefined, ADMIN_PHONE);
    const plan = await admin.must<Created>('POST', '/vendor/plans', {
      code: `main${RUN}`,
      name: `Main paths ${RUN}`,
      packages: Object.values(PackageKey),
      maxUsers: 10,
      maxStorageMb: 100,
      maxSmsPerMonth: 100,
      monthlyPrice: 0,
      yearlyPrice: 0,
      trialDays: 30,
    });
    await admin.must('POST', '/vendor/customers', {
      name: `Main ${SLUG}`,
      slug: SLUG,
      contactPhone: OWNER_PHONE,
      planId: plan.id,
      trialDays: 30,
      ownerFullName: `Owner ${SLUG}`,
      ownerPhone: OWNER_PHONE,
      ownerPassword: PASSWORD,
    });
    owner = await signIn(app, SLUG, OWNER_PHONE);
    me = await owner.must<Profile>('GET', '/auth/me');
  });

  after(async () => {
    await app?.close();
  });

  it('signs in and refuses a wrong password', async () => {
    assert.ok(me.userId);
    const stranger = new TestClient(app);
    const reply = await stranger.send('POST', '/auth/login', {
      tenantSlug: SLUG,
      phone: OWNER_PHONE,
      password: 'wrong-password-1',
    });
    assert.equal(reply.status, 401);
  });

  it('takes a lead and makes a customer of it', async () => {
    const lead = await owner.must<Created>('POST', '/leads', {
      name: `Lead ${RUN}`,
      phone: `0935${RUN}`,
    });
    await owner.must('POST', `/leads/${lead.id}/status`, {
      status: 'responded',
    });
    const contact = await owner.must<Created>('POST', '/contacts', {
      type: 'person',
      name: `Customer ${RUN}`,
      phones: [`0936${RUN}`],
    });
    contactId = contact.id;
    const read = await owner.must<{ name: string }>(
      'GET',
      `/contacts/${contactId}`
    );
    assert.equal(read.name, `Customer ${RUN}`);
  });

  it('opens a deal and logs a call on it', async () => {
    const deal = await owner.must<Created>('POST', '/deals', {
      title: `Deal ${RUN}`,
      contactId,
      value: PRICE,
    });
    await owner.must('POST', '/activities', {
      type: 'call',
      contactId,
      relatedType: 'deal',
      relatedId: deal.id,
      subject: `Call ${RUN}`,
    });
    const items = await owner.must<{ subject?: string }[]>(
      'GET',
      `/activities?contactId=${contactId}`
    );
    assert.ok(items.some(item => item.subject === `Call ${RUN}`));
  });

  it('creates a task and completes it', async () => {
    const task = await owner.must<Created>('POST', '/tasks', {
      title: `Task ${RUN}`,
      dueAt: new Date(Date.now() + DAY_MS).toISOString(),
      contactId,
    });
    const done = await owner.must<Task>('POST', `/tasks/${task.id}/complete`, {
      resultNote: 'done',
    });
    assert.equal(done.status, 'done');
  });

  it('issues an invoice and marks it paid by a payment', async () => {
    const product = await owner.must<Created>('POST', '/products', {
      name: `Course ${RUN}`,
      unitPrice: PRICE,
      taxRate: 0,
    });
    const draft = await owner.must<Invoice>('POST', '/invoices', {
      kind: 'invoice',
      contactId,
      issueDate: new Date().toISOString().slice(0, 10),
      items: [{ productId: product.id, quantity: 1 }],
    });
    await owner.must('POST', `/invoices/${draft.id}/issue`);
    await owner.must('POST', '/payments', {
      contactId,
      direction: 'receipt',
      amount: PRICE,
      method: 'card',
      paidAt: new Date().toISOString(),
      allocations: [{ invoiceId: draft.id, amount: PRICE }],
    });
    const paid = await owner.must<Invoice>('GET', `/invoices/${draft.id}`);
    assert.equal(paid.status, 'paid');
  });

  it('books an appointment', async () => {
    const startsAt = Date.now() + 2 * DAY_MS;
    const appointment = await owner.must<Created>('POST', '/appointments', {
      title: `Consult ${RUN}`,
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(startsAt + HOUR_MS).toISOString(),
      contactId,
      reminderMinutes: 60,
    });
    assert.ok(appointment.id);
  });

  it('runs a clinic visit', async () => {
    await owner.must('PUT', `/clinic/members/${me.userId}`, {
      role: 'doctor',
      department: 'General',
      canSeeClinical: true,
    });
    const service = await owner.must<Created>('POST', '/clinic/services', {
      name: `Visit ${RUN}`,
      durationMinutes: 30,
      price: PRICE,
      depositAmount: 0,
      formFields: [],
      isActive: true,
    });
    const visit = await owner.must<Created>('POST', '/clinic/visits', {
      contactId,
      doctorUserId: me.userId,
      serviceId: service.id,
    });
    assert.ok(visit.id);
  });

  it('opens an education case', async () => {
    const monthStart = `${new Date().toISOString().slice(0, 8)}01`;
    const record = await owner.must<Created>('POST', '/education/cases', {
      contactId,
      caseType: 'education',
      title: `Case ${RUN}`,
      counselorUserId: me.userId,
      intake: {},
      sessionsPerMonth: 2,
      followUpsPerMonth: 4,
      startsOn: monthStart,
    });
    assert.ok(record.id);
  });
});
