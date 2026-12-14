import { normalizePhone } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  PRODUCT_LOOKUP_PORT,
  ProductLookupPort,
} from '@modules/catalog/use-case/port';
import {
  CONTACT_INTAKE_PORT,
  CONTACT_REFERENCE_PORT,
  ContactIntakePort,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { LEAD_MESSAGES } from '../../domain/constant';
import { needsReview } from '../../domain/util';
import { CreateLeadRequestDto, SaveLeadRequestDto } from '../dto';

/** Finds or creates the lead's contact and checks the records a lead names. */
@Injectable()
export class LeadReferenceService {
  constructor(
    @Inject(CONTACT_INTAKE_PORT) private readonly intake: ContactIntakePort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(PRODUCT_LOOKUP_PORT) private readonly products: ProductLookupPort
  ) {}

  async resolveContact(
    input: CreateLeadRequestDto
  ): Promise<{ id: string; isNew: boolean; needsReview: boolean }> {
    if (input.contactId) {
      if (!(await this.contacts.exists(input.contactId))) {
        throw AppException.notFound(LEAD_MESSAGES.CONTACT_NOT_FOUND);
      }
      return { id: input.contactId, isNew: false, needsReview: false };
    }
    if (!input.phone?.trim()) {
      throw AppException.badRequest(LEAD_MESSAGES.CONTACT_OR_PHONE_REQUIRED);
    }
    const phone = normalizePhone(input.phone);
    const name = input.name?.trim() ?? '';
    const contact = await this.intake.findOrCreate({
      name: name || LEAD_MESSAGES.NO_NAME,
      phone,
      email: input.email,
      city: input.city,
      source: input.source,
    });
    return {
      id: contact.id,
      isNew: contact.isNew,
      needsReview: contact.isNew && needsReview(name, phone),
    };
  }

  async check(input: SaveLeadRequestDto): Promise<void> {
    if (
      input.referrerContactId &&
      !(await this.contacts.exists(input.referrerContactId))
    ) {
      throw AppException.badRequest(LEAD_MESSAGES.REFERRER_NOT_FOUND);
    }
    const ids = input.interestProductIds ?? [];
    if (ids.length) {
      const found = await this.products.findSnapshots(ids);
      if (ids.some(productId => !found.has(productId))) {
        throw AppException.badRequest(LEAD_MESSAGES.PRODUCT_NOT_FOUND);
      }
    }
  }
}
