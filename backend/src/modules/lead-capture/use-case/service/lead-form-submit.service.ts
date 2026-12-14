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
import { hashAddress, looksAutomated } from '../../domain/util';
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
    return PublicLeadFormResponseDto.fromEntity(await this.findOpen(token));
  }

  async submit(
    token: string,
    input: SubmitLeadFormRequestDto,
    address: string
  ): Promise<string> {
    const form = await this.findOpen(token);
    return this.context.runAsTenantSystem(form.tenantId, async () => {
      const ipHash = hashAddress(form.id, address);
      const since = new Date(Date.now() - LEAD_FORM_IP_WINDOW_MS);
      if (
        (await this.submissions.countSince(form.id, ipHash, since)) >=
        LEAD_FORM_IP_LIMIT
      ) {
        throw AppException.tooManyRequests(LEAD_FORM_MESSAGES.RATE_LIMITED);
      }
      const thanks = form.successMessage ?? LEAD_FORM_MESSAGES.DEFAULT_SUCCESS;
      if (looksAutomated(input.website, input.renderedAt, Date.now())) {
        await this.record(form, ipHash, FormSubmissionStatus.SPAM, null);
        return thanks;
      }
      const leadId = await this.leads.register(
        this.toLead(form, input),
        LeadChannel.FORM
      );
      await this.record(form, ipHash, FormSubmissionStatus.ACCEPTED, leadId);
      return thanks;
    });
  }

  /** Unknown, inactive, or the tenant lost the add-on: all look the same. */
  private async findOpen(token: string): Promise<LeadForm> {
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

  private toLead(form: LeadForm, input: SubmitLeadFormRequestDto) {
    const phone = normalizePhone(input.phone);
    if (!LEAD_VALID_PHONE.test(phone)) {
      throw AppException.badRequest(LEAD_FORM_MESSAGES.PHONE_INVALID);
    }
    const value = (mode: FormFieldMode, given: string | undefined) => {
      const text = mode === FormFieldMode.HIDDEN ? '' : (given?.trim() ?? '');
      if (mode === FormFieldMode.REQUIRED && !text) {
        throw AppException.badRequest(LEAD_FORM_MESSAGES.FIELD_REQUIRED);
      }
      return text || undefined;
    };
    if (!input.name.trim()) {
      throw AppException.badRequest(LEAD_FORM_MESSAGES.FIELD_REQUIRED);
    }
    return {
      name: input.name.trim(),
      phone,
      email: value(form.fields.email, input.email),
      city: value(form.fields.city, input.city),
      need: value(form.fields.need, input.need),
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
