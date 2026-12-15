import {
  ATTACHMENT_PORTAL_PORT,
  AttachmentPortalPort,
  PortalFileDownload,
} from '@modules/attachment/use-case/port';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  CUSTOM_FIELD_PORTAL_PORT,
  CustomFieldPortalPort,
} from '@modules/custom-field/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { PORTAL_MESSAGES } from '../../domain/constant';
import {
  PORTAL_ACCOUNT_REPOSITORY_TOKEN,
  PortalAccountRepositoryPort,
  PortalActor,
} from '../../domain/interface';
import { PortalFileResponseDto, PortalProfileResponseDto } from '../dto';

/**
 * What a signed-in customer sees: only their own record, and of it only
 * what staff published (21.11). Every read is pinned to the actor's contact.
 */
@Injectable()
export class PortalProfileService {
  constructor(
    @Inject(PORTAL_ACCOUNT_REPOSITORY_TOKEN)
    private readonly accounts: PortalAccountRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(CUSTOM_FIELD_PORTAL_PORT)
    private readonly fields: CustomFieldPortalPort,
    @Inject(ATTACHMENT_PORTAL_PORT)
    private readonly files: AttachmentPortalPort,
    private readonly context: RequestContextService
  ) {}

  profile(actor: PortalActor): Promise<PortalProfileResponseDto> {
    return this.context.runAsTenantSystem(actor.tenantId, async () => {
      const account = await this.accounts.findById(actor.accountId);
      const contact = await this.contacts.findMessagingInfo(actor.contactId);
      if (!account || !contact) throw AppException.unauthorized();
      return {
        name: contact.name,
        phone: account.phone,
        fields: await this.fields.publishedContactValues(actor.contactId),
      };
    });
  }

  listFiles(actor: PortalActor): Promise<PortalFileResponseDto[]> {
    return this.context.runAsTenantSystem(actor.tenantId, async () => {
      const files = await this.files.listPublished(actor.contactId);
      return files.map(file => ({
        ...file,
        createdAt: file.createdAt.toISOString(),
      }));
    });
  }

  download(actor: PortalActor, id: string): Promise<PortalFileDownload> {
    return this.context.runAsTenantSystem(actor.tenantId, async () => {
      const file = await this.files.openPublished(id, actor.contactId);
      if (!file) throw AppException.notFound(PORTAL_MESSAGES.FILE_NOT_FOUND);
      return file;
    });
  }
}
