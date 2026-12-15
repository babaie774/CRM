import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { CONTACT_MESSAGES } from '../../domain/constant';
import {
  CONTACT_RELATION_REPOSITORY_TOKEN,
  CONTACT_REPOSITORY_TOKEN,
  ContactRelationRepositoryPort,
  ContactRepositoryPort,
} from '../../domain/interface';
import {
  ContactRelationResponseDto,
  SaveContactRelationRequestDto,
} from '../dto';

@Injectable()
export class ContactRelationService {
  constructor(
    @Inject(CONTACT_REPOSITORY_TOKEN)
    private readonly contacts: ContactRepositoryPort,
    @Inject(CONTACT_RELATION_REPOSITORY_TOKEN)
    private readonly relations: ContactRelationRepositoryPort
  ) {}

  async findForContact(
    contactId: string
  ): Promise<ContactRelationResponseDto[]> {
    const relations = await this.relations.findForContact(contactId);
    const ids = relations.flatMap(relation => [
      relation.contactId,
      relation.relatedContactId,
    ]);
    const contacts = await this.contacts.findByIds(Array.from(new Set(ids)));
    const names = new Map(contacts.map(contact => [contact.id, contact.name]));
    return relations
      .filter(
        relation =>
          names.has(relation.contactId) && names.has(relation.relatedContactId)
      )
      .map(relation =>
        ContactRelationResponseDto.fromEntity(relation, contactId, names)
      );
  }

  async create(
    contactId: string,
    input: SaveContactRelationRequestDto
  ): Promise<void> {
    const found = await this.contacts.findByIds([
      contactId,
      input.relatedContactId,
    ]);
    if (found.length !== 2) {
      throw AppException.notFound(CONTACT_MESSAGES.NOT_FOUND);
    }
    await this.relations.create({
      contactId,
      relatedContactId: input.relatedContactId,
      relationType: input.relationType.trim(),
    });
  }

  async remove(relationId: string): Promise<void> {
    if (!(await this.relations.findById(relationId))) {
      throw AppException.notFound();
    }
    await this.relations.softDelete(relationId);
  }
}
