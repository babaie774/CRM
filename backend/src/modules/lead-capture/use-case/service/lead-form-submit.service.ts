import { PackageKey } from '@modules/base/auth/domain/enum';
import { normalizePhone } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { LEAD_VALID_PHONE } from '@modules/lead/domain/constant';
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
  LEAD_FORM_IP_LIMIT,
  LEAD_FORM_IP_WINDOW_MS,
  LEAD_FORM_MESSAGES,
  LEAD_FORM_TOKEN_PATTERN,
} from '../../domain/constant';
import { LeadForm } from '../../domain/entity';
import { FormFieldMode, FormSubmissionStatus } from '../../domain/enum';
import {
  LEAD_FORM_REPOSITORY_TOKEN,
  LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN,
  LeadFormRepositoryPort,
  LeadFormSubmissionRepositoryPort,
} from '../../domain/interface';
import { fieldValue, hashAddress, looksAutomated } from '../../domain/util';
import { PublicLeadFormResponseDto, SubmitLeadFormRequestDto } from '../dto';

/** Visitor side of web forms, without a login (02.03, 02.09, 02.12). */
@Injectable()
export class LeadFormSubmitService {
  constructor(
    @Inject(LEAD_FORM_REPOSITORY_TOKEN)
    private readonly forms: LeadFormRepositoryPort,
    @Inject(LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN)
    private readonly submissions: LeadFormSubmissionRepositoryPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService
  ) {}

  async findPublic(token: string): Promise<PublicLeadFormResponseDto> {
    return PublicLeadFormResponseDto.fromEntity(await this.open(token));
  }

  async submit(
    token: string,
    input: SubmitLeadFormRequestDto,
    address: string
  ): Promise<string> {
    const form = await this.open(token);
    return this.context.runAsTenantSystem(form.tenantId, async () => {
      await this.accept(form, input, address);
      return this.thanks(form);
    });
  }

  thanks(form: LeadForm): string {
    return form.successMessage ?? LEAD_FORM_MESSAGES.DEFAULT_SUCCESS;
  }

  /**
   * The address limit and bot checks, then the lead. Returns null for a post
   * that looks automated: it is counted, and the visitor sees the usual thanks.
   * Runs inside the form's tenant.
   */
  async accept(
    form: LeadForm,
    input: SubmitLeadFormRequestDto,
    address: string,
    isFirstStep = false
  ): Promise<string | null> {
    const ipHash = hashAddress(form.id, address);
    const since = new Date(Date.now() - LEAD_FORM_IP_WINDOW_MS);
    if (
      (await this.submissions.countSince(form.id, ipHash, since)) >=
      LEAD_FORM_IP_LIMIT
    ) {
      throw AppException.tooManyRequests(LEAD_FORM_MESSAGES.RATE_LIMITED);
    }
    if (looksAutomated(input.website, input.renderedAt, Date.now())) {
      await this.record(form, ipHash, FormSubmissionStatus.SPAM, null);
      return null;
    }
    const leadId = await this.leads.register(
      this.toLead(form, input, isFirstStep),
      LeadChannel.FORM
    );
    await this.record(form, ipHash, FormSubmissionStatus.ACCEPTED, leadId);
    return leadId;
  }

  /** Unknown, inactive, or the tenant lost the add-on: all look the same. */
  async open(token: string): Promise<LeadForm> {
    const form = LEAD_FORM_TOKEN_PATTERN.test(token)
      ? await this.forms.findActiveByToken(token)
      : null;
    const access = form
      ? await this.tenants.findAccessById(form.tenantId)
      : null;
    if (
      !form ||
      !access?.isActive ||
      !access.packages.includes(PackageKey.MARKETING)
    ) {
      throw AppException.notFound(LEAD_FORM_MESSAGES.NOT_FOUND);
    }
    return form;
  }

  /** Need and city wait for the next step of a multi-step form (25.04). */
  private toLead(
    form: LeadForm,
    input: SubmitLeadFormRequestDto,
    isFirstStep: boolean
  ) {
    const phone = normalizePhone(input.phone);
    if (!LEAD_VALID_PHONE.test(phone)) {
      throw AppException.badRequest(LEAD_FORM_MESSAGES.PHONE_INVALID);
    }
    const value = (
      mode: FormFieldMode,
      given: string | undefined,
      isLater = false
    ) => {
      if (isLater && isFirstStep) return undefined;
      return fieldValue(mode, given);
    };
    if (!input.name.trim()) {
      throw AppException.badRequest(LEAD_FORM_MESSAGES.FIELD_REQUIRED);
    }
    return {
      name: input.name.trim(),
      phone,
      email: value(form.fields.email, input.email),
      city: value(form.fields.city, input.city, true),
      need: value(form.fields.need, input.need, true),
      source: form.source,
      campaignId: form.campaignId ?? undefined,
      utm: input.utm,
    };
  }

  private record(
    form: LeadForm,
    ipHash: string,
    status: FormSubmissionStatus,
    leadId: string | null
  ): Promise<void> {
    return this.submissions.add({ formId: form.id, ipHash, status, leadId });
  }
}
