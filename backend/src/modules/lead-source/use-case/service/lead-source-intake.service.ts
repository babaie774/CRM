import { PackageKey } from '@modules/base/auth/domain/enum';
import { normalizePhone } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { LeadChannel } from '@modules/lead/domain/enum';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  LEAD_SOURCE_ERROR_MAX_LENGTH,
  LEAD_SOURCE_MESSAGES as M,
  LEAD_SOURCE_TOKEN_PATTERN,
} from '../../domain/constant';
import {
  LeadSource,
  LeadSourceCredentials,
  LeadSourceEvent,
} from '../../domain/entity';
import { LeadSourceEventStatus, LeadSourceKind } from '../../domain/enum';
import {
  LEAD_SOURCE_REPOSITORY_TOKEN,
  LEAD_SOURCE_STORE_PORT,
  LeadSourceRepositoryPort,
  LeadSourceStorePort,
  META_LEAD_GATEWAY_PORT,
  MetaLeadGatewayPort,
} from '../../domain/interface';
import {
  IncomingLead,
  mapMetaLead,
  metaSignatureMatches,
  parseMarketplaceLeads,
  parseMetaLeadRefs,
  secretMatches,
} from '../../domain/util';
import { LeadIntakeResponseDto } from '../dto';

/** What the public webhook was given besides the parsed body. */
export interface IntakeRequest {
  rawBody: Buffer | undefined;
  signature: string | undefined;
  secret: string | undefined;
}

type Outcome = LeadSourceEventStatus;

const UTM_MEDIUM = 'lead-source';

/**
 * Leads posted by Meta lead ads, Divar, Sheypoor or a bridge (02.13): each
 * outside id becomes one lead with the source's name, once.
 */
@Injectable()
export class LeadSourceIntakeService {
  constructor(
    @Inject(LEAD_SOURCE_STORE_PORT) private readonly store: LeadSourceStorePort,
    @Inject(LEAD_SOURCE_REPOSITORY_TOKEN)
    private readonly sources: LeadSourceRepositoryPort,
    @Inject(META_LEAD_GATEWAY_PORT) private readonly meta: MetaLeadGatewayPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService
  ) {}

  /** Meta's subscription check: echo the challenge when the token matches. */
  async verify(token: string, verifyToken: string, challenge: string) {
    const source = await this.open(token);
    const secrets = await this.secretsOf(source);
    if (
      source.kind !== LeadSourceKind.INSTAGRAM ||
      !secretMatches(verifyToken, secrets.verifyToken)
    ) {
      throw AppException.forbidden(M.BAD_SIGNATURE);
    }
    return challenge;
  }

  async receive(
    token: string,
    body: unknown,
    request: IntakeRequest
  ): Promise<LeadIntakeResponseDto> {
    const source = await this.open(token);
    const secrets = await this.secretsOf(source);
    const isMeta = source.kind === LeadSourceKind.INSTAGRAM;
    const isTrusted = isMeta
      ? metaSignatureMatches(
          request.rawBody,
          request.signature,
          secrets.appSecret
        )
      : secretMatches(request.secret, secrets.sharedSecret);
    if (!isTrusted) throw AppException.forbidden(M.BAD_SIGNATURE);
    return this.context.runAsTenantSystem(source.tenantId, async () => {
      const incoming = isMeta
        ? await this.readMeta(body, secrets)
        : parseMarketplaceLeads(body).map(lead => ({ lead, error: null }));
      const result = {
        received: incoming.length,
        created: 0,
        duplicates: 0,
        failed: 0,
      };
      let lastError: string | null = null;
      for (const item of incoming) {
        const outcome = await this.take(source, item.lead, item.error);
        if (outcome.status === LeadSourceEventStatus.CREATED)
          result.created += 1;
        if (outcome.status === LeadSourceEventStatus.DUPLICATE)
          result.duplicates += 1;
        if (outcome.status === LeadSourceEventStatus.FAILED) {
          result.failed += 1;
          lastError = outcome.error;
        }
      }
      await this.sources.markReceived(source.id, result.created, lastError);
      return result;
    });
  }

  private async readMeta(body: unknown, secrets: LeadSourceCredentials) {
    const refs = parseMetaLeadRefs(body);
    const items: { lead: IncomingLead; error: string | null }[] = [];
    for (const ref of refs) {
      const fetched = await this.meta.fetchLead(
        ref.leadgenId,
        secrets.pageAccessToken ?? ''
      );
      items.push({
        lead: mapMetaLead(ref, fetched.lead),
        error: fetched.error
          ? `${M.META_FETCH_FAILED}: ${fetched.error}`
          : null,
      });
    }
    return items;
  }

  /** One outside lead: skipped if seen, kept as failed if unusable. */
  private async take(
    source: LeadSource,
    lead: IncomingLead,
    fetchError: string | null
  ): Promise<{ status: Outcome; error: string | null }> {
    const events = this.store.of(LeadSourceEvent);
    const seen = await events.findOne({
      sourceId: source.id,
      externalId: lead.externalId,
    });
    if (seen && seen.status !== LeadSourceEventStatus.FAILED) {
      return { status: LeadSourceEventStatus.DUPLICATE, error: null };
    }
    const created = fetchError
      ? { leadId: null, error: fetchError }
      : await this.register(source, lead);
    const { leadId, error } = created;
    const status = leadId
      ? LeadSourceEventStatus.CREATED
      : LeadSourceEventStatus.FAILED;
    const values = {
      status,
      leadId,
      contactName: lead.name,
      error: error?.slice(0, LEAD_SOURCE_ERROR_MAX_LENGTH) ?? null,
    };
    if (seen) await events.save(Object.assign(seen, values));
    else
      await events.create({
        sourceId: source.id,
        externalId: lead.externalId,
        ...values,
      });
    return { status, error: values.error };
  }

  /** The CRM lead, or why it could not be made. */
  private async register(
    source: LeadSource,
    lead: IncomingLead
  ): Promise<{ leadId: string | null; error: string | null }> {
    if (!lead.phone) return { leadId: null, error: M.PHONE_MISSING };
    try {
      const leadId = await this.leads.register(
        {
          name: lead.name ?? undefined,
          phone: normalizePhone(lead.phone),
          email: lead.email ?? undefined,
          city: lead.city ?? undefined,
          topic: lead.topic ?? undefined,
          need: lead.message ?? undefined,
          source: source.name,
          campaignId: source.campaignId ?? undefined,
          utm: { source: source.kind, medium: UTM_MEDIUM },
        },
        LeadChannel.API
      );
      return { leadId, error: null };
    } catch (caught) {
      const reason = caught instanceof Error ? caught.message : String(caught);
      return { leadId: null, error: reason };
    }
  }

  /** Unknown, inactive, or the business lost the add-on: all look the same. */
  private async open(token: string): Promise<LeadSource> {
    const source = LEAD_SOURCE_TOKEN_PATTERN.test(token)
      ? await this.sources.findByToken(token)
      : null;
    const access = source
      ? await this.tenants.findAccessById(source.tenantId)
      : null;
    if (
      !source?.isActive ||
      !access?.isActive ||
      !access.packages.includes(PackageKey.MARKETING)
    ) {
      throw AppException.notFound(M.NOT_FOUND);
    }
    return source;
  }

  private secretsOf(source: LeadSource): Promise<LeadSourceCredentials> {
    return this.context.runAsTenantSystem(source.tenantId, () =>
      this.sources.findCredentials(source.id)
    );
  }
}
