import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  PRODUCT_LOOKUP_PORT,
  ProductLookupPort,
} from '@modules/catalog/use-case/port';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  SALES_GROWTH_MESSAGES as M,
  UPSELL_AUDIT_ENTITY,
  UPSELL_LINK,
  UPSELL_MAX_RULES,
  MS_IN_DAY,
} from '../../domain/constant';
import { UpsellOffer, UpsellRule } from '../../domain/entity';
import { UpsellOfferStatus } from '../../domain/enum';
import {
  GROWTH_QUERY_REPOSITORY_TOKEN,
  GrowthQueryRepositoryPort,
  UPSELL_STORE_PORT,
  UpsellStorePort,
} from '../../domain/interface';
import {
  CloseUpsellOfferRequestDto,
  CreateUpsellOfferRequestDto,
  SaveUpsellRuleRequestDto,
  UpsellOfferQueryRequestDto,
  UpsellOfferResponseDto,
  UpsellRuleResponseDto,
} from '../dto';

/**
 * Add-on and VIP offers after a purchase (25.07): rules raise an offer for the
 * invoice owner when a paid invoice holds a product; staff also add offers by
 * hand from the customer's need.
 */
@Injectable()
export class UpsellService {
  constructor(
    @Inject(UPSELL_STORE_PORT) private readonly store: UpsellStorePort,
    @Inject(GROWTH_QUERY_REPOSITORY_TOKEN)
    private readonly queries: GrowthQueryRepositoryPort,
    @Inject(PRODUCT_LOOKUP_PORT) private readonly products: ProductLookupPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly audit: AuditService,
    private readonly context: RequestContextService
  ) {}

  async rules(): Promise<UpsellRuleResponseDto[]> {
    const rows = await this.store
      .of(UpsellRule)
      .findAll({}, { name: 'ASC' }, UPSELL_MAX_RULES);
    const names = await this.productNames(
      rows.flatMap(row => [row.triggerProductId, row.offerProductId])
    );
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      triggerProductId: row.triggerProductId,
      triggerProductName: names.get(row.triggerProductId) ?? null,
      offerProductId: row.offerProductId,
      offerProductName: names.get(row.offerProductId) ?? null,
      pitch: row.pitch,
      delayDays: row.delayDays,
      isActive: row.isActive,
    }));
  }

  async saveRule(
    id: string | null,
    input: SaveUpsellRuleRequestDto
  ): Promise<UpsellRuleResponseDto[]> {
    if (input.triggerProductId === input.offerProductId) {
      throw AppException.badRequest(M.UPSELL_SAME_PRODUCT);
    }
    const found = await this.products.findSnapshots([
      input.triggerProductId,
      input.offerProductId,
    ]);
    if (found.size < 2) throw AppException.badRequest(M.PRODUCT_NOT_FOUND);
    const table = this.store.of(UpsellRule);
    const values = {
      name: input.name.trim(),
      triggerProductId: input.triggerProductId,
      offerProductId: input.offerProductId,
      pitch: input.pitch?.trim() || null,
      delayDays: input.delayDays,
      isActive: input.isActive,
    };
    if (id) {
      const row = await table.findById(id);
      if (!row) throw AppException.notFound(M.UPSELL_RULE_NOT_FOUND);
      await table.save(Object.assign(row, values));
    } else {
      if ((await table.count({})) >= UPSELL_MAX_RULES) {
        throw AppException.badRequest(M.UPSELL_RULES_FULL);
      }
      await table.create(values);
    }
    return this.rules();
  }

  async offers(
    query: UpsellOfferQueryRequestDto
  ): Promise<Page<UpsellOfferResponseDto>> {
    const isManager = this.isManager();
    const isMine = query.scope !== 'all' || !isManager;
    const page = await this.store.of(UpsellOffer).findPage(
      {
        ...(isMine ? { ownerUserId: this.context.getUserId() } : {}),
        ...(query.status ? { status: query.status } : {}),
        ...(query.contactId ? { contactId: query.contactId } : {}),
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async create(
    input: CreateUpsellOfferRequestDto
  ): Promise<UpsellOfferResponseDto> {
    if (!(await this.contacts.exists(input.contactId))) {
      throw AppException.notFound(M.CONTACT_NOT_FOUND);
    }
    const found = await this.products.findSnapshots([input.offerProductId]);
    if (!found.size) throw AppException.badRequest(M.PRODUCT_NOT_FOUND);
    const offer = await this.store.of(UpsellOffer).create({
      contactId: input.contactId,
      offerProductId: input.offerProductId,
      ruleId: null,
      invoiceId: null,
      ownerUserId: this.context.getUserId(),
      need: input.need?.trim() || null,
      status: UpsellOfferStatus.OPEN,
      dueAt: new Date(),
      closedAt: null,
      closeNote: null,
    });
    await this.audit.recordEvent({
      entityType: UPSELL_AUDIT_ENTITY,
      entityId: offer.id,
      action: AuditAction.CREATE,
    });
    const [response] = await this.toResponses([offer]);
    return response;
  }

  async close(
    id: string,
    input: CloseUpsellOfferRequestDto
  ): Promise<UpsellOfferResponseDto> {
    const table = this.store.of(UpsellOffer);
    const offer = await table.findById(id);
    const userId = this.context.getUserId();
    if (!offer || (!this.isManager() && offer.ownerUserId !== userId)) {
      throw AppException.notFound(M.UPSELL_OFFER_NOT_FOUND);
    }
    if (offer.status !== UpsellOfferStatus.OPEN) {
      throw AppException.conflict(M.UPSELL_OFFER_CLOSED);
    }
    const before = { id: offer.id, status: offer.status };
    offer.status = input.status;
    offer.closedAt = new Date();
    offer.closeNote = input.note?.trim() || null;
    await table.save(offer);
    const after = { id: offer.id, status: offer.status };
    await this.audit.recordChanges(UPSELL_AUDIT_ENTITY, before, after);
    const [response] = await this.toResponses([offer]);
    return response;
  }

  /** A payment left invoices paid: raise the offers their products call for. */
  async onPaymentSaved(paymentId: string): Promise<boolean> {
    const invoices = await this.queries.findPaidInvoicesOf(paymentId);
    if (!invoices.length) return false;
    const rules = await this.store
      .of(UpsellRule)
      .findAll({ isActive: true }, undefined, UPSELL_MAX_RULES);
    let raised = 0;
    for (const invoice of invoices) {
      for (const rule of rules) {
        if (!invoice.productIds.includes(rule.triggerProductId)) continue;
        if (invoice.productIds.includes(rule.offerProductId)) continue;
        const existing = await this.store
          .of(UpsellOffer)
          .findOne({ ruleId: rule.id, invoiceId: invoice.invoiceId });
        if (existing) continue;
        const offer = await this.store.of(UpsellOffer).create({
          contactId: invoice.contactId,
          offerProductId: rule.offerProductId,
          ruleId: rule.id,
          invoiceId: invoice.invoiceId,
          ownerUserId: invoice.ownerUserId,
          need: null,
          status: UpsellOfferStatus.OPEN,
          dueAt: new Date(Date.now() + rule.delayDays * MS_IN_DAY),
          closedAt: null,
          closeNote: null,
        });
        await this.notifier.notify({
          userIds: [invoice.ownerUserId],
          title: M.UPSELL_NOTIFY_TITLE,
          body: rule.name,
          link: `${UPSELL_LINK}?id=${offer.id}`,
        });
        raised++;
      }
    }
    return raised > 0;
  }

  private isManager(): boolean {
    return TENANT_WIDE_ROLES.includes(this.context.getActor().role as RoleType);
  }

  private async productNames(ids: string[]): Promise<Map<string, string>> {
    const snapshots = await this.products.findSnapshots([...new Set(ids)]);
    return new Map(
      [...snapshots.values()].map(product => [product.id, product.name])
    );
  }

  private async toResponses(
    offers: UpsellOffer[]
  ): Promise<UpsellOfferResponseDto[]> {
    const ruleIds = [
      ...new Set(offers.map(row => row.ruleId).filter(Boolean)),
    ] as string[];
    const rules = ruleIds.length
      ? await this.store.of(UpsellRule).findAll({}, undefined, UPSELL_MAX_RULES)
      : [];
    const ruleById = new Map(rules.map(rule => [rule.id, rule]));
    const [products, contacts, owners] = await Promise.all([
      this.productNames(offers.map(row => row.offerProductId)),
      this.contacts.findNames(offers.map(row => row.contactId)),
      this.users.findNames(offers.map(row => row.ownerUserId)),
    ]);
    return offers.map(row => {
      const rule = row.ruleId ? ruleById.get(row.ruleId) : undefined;
      return {
        id: row.id,
        contactId: row.contactId,
        contactName: contacts.get(row.contactId) ?? null,
        offerProductId: row.offerProductId,
        offerProductName: products.get(row.offerProductId) ?? null,
        ruleName: rule?.name ?? null,
        pitch: rule?.pitch ?? null,
        invoiceId: row.invoiceId,
        ownerUserId: row.ownerUserId,
        ownerName: owners.get(row.ownerUserId) ?? null,
        need: row.need,
        status: row.status,
        dueAt: row.dueAt,
        closedAt: row.closedAt,
        closeNote: row.closeNote,
        createdAt: row.createdAt,
      };
    });
  }
}
