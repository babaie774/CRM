import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ContactRelation } from '../../domain/entity';
import { ContactRelationRepositoryPort } from '../../domain/interface';

@Injectable()
export class ContactRelationRepository implements ContactRelationRepositoryPort {
  private readonly scoped: TenantScopedRepository<ContactRelation>;

  constructor(
    @InjectRepository(ContactRelation)
    private readonly orm: Repository<ContactRelation>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findForContact(contactId: string): Promise<ContactRelation[]> {
    return this.orm.find({
      where: [
        this.scoped.scopedWhere({ contactId }),
        this.scoped.scopedWhere({ relatedContactId: contactId }),
      ],
      order: { createdAt: 'ASC' },
    });
  }

  create(values: Partial<ContactRelation>): Promise<ContactRelation> {
    return this.scoped.create(values);
  }

  findById(id: string): Promise<ContactRelation | null> {
    return this.scoped.findById(id);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  async moveContact(fromId: string, toId: string): Promise<void> {
    const tenantId = this.scoped.tenantId();
    await this.orm.update({ tenantId, contactId: fromId }, { contactId: toId });
    await this.orm.update(
      { tenantId, relatedContactId: fromId },
      { relatedContactId: toId }
    );
  }
}
