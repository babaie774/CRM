import { AccessSection } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ArrayContains,
  Brackets,
  In,
  IsNull,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';

import { Contact } from '../../domain/entity';
import {
  ContactListFilter,
  ContactRepositoryPort,
} from '../../domain/interface';

const ALIAS = 'contact';

@Injectable()
export class ContactRepository implements ContactRepositoryPort {
  private readonly scoped: TenantScopedRepository<Contact>;

  constructor(
    @InjectRepository(Contact) private readonly orm: Repository<Contact>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context, {
      ownerField: 'ownerUserId',
      section: AccessSection.CONTACTS,
    });
  }

  findById(id: string): Promise<Contact | null> {
    return this.scoped.findById(id);
  }

  findByIds(ids: string[]): Promise<Contact[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.orm.find({ where: this.scoped.scopedWhere({ id: In(ids) }) });
  }

  async findPage(
    filter: ContactListFilter,
    page: PageRequest
  ): Promise<Page<Contact>> {
    const [items, total] = await this.filtered(filter)
      .orderBy(`${ALIAS}.createdAt`, 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  findForExport(filter: ContactListFilter, limit: number): Promise<Contact[]> {
    return this.filtered(filter)
      .orderBy(`${ALIAS}.createdAt`, 'DESC')
      .take(limit)
      .getMany();
  }

  findDuplicates(
    phones: string[],
    emails: string[],
    excludeId: string | null,
    limit: number
  ): Promise<Contact[]> {
    if (!phones.length && !emails.length) return Promise.resolve([]);
    const query = this.scoped.scopedQuery(ALIAS).andWhere(
      new Brackets(match => {
        if (phones.length)
          match.orWhere(`${ALIAS}.phones && :phones`, { phones });
        if (emails.length)
          match.orWhere(`${ALIAS}.emails && :emails`, { emails });
      })
    );
    if (excludeId) query.andWhere(`${ALIAS}.id <> :excludeId`, { excludeId });
    return query.take(limit).getMany();
  }

  findByPhoneTenantWide(phone: string): Promise<Contact | null> {
    return this.scoped.orm.findOne({
      where: {
        tenantId: this.scoped.tenantId(),
        phones: ArrayContains([phone]),
      },
      order: { createdAt: 'ASC' },
    });
  }

  async setOwnerIfEmpty(id: string, userId: string): Promise<void> {
    await this.scoped.orm.update(
      { id, tenantId: this.scoped.tenantId(), ownerUserId: IsNull() },
      { ownerUserId: userId }
    );
  }

  async markDoNotContactByPhone(phone: string): Promise<number> {
    const result = await this.scoped.orm.update(
      {
        tenantId: this.scoped.tenantId(),
        phones: ArrayContains([phone]),
        isDoNotContact: false,
      },
      { isDoNotContact: true }
    );
    return result.affected ?? 0;
  }

  async findDistinctTags(limit: number): Promise<string[]> {
    const rows = await this.scoped
      .scopedQuery(ALIAS)
      .select(`DISTINCT unnest(${ALIAS}.tags)`, 'tag')
      .orderBy('tag')
      .limit(limit)
      .getRawMany<{ tag: string }>();
    return rows.map(row => row.tag);
  }

  findDeletedPage(page: PageRequest): Promise<Page<Contact>> {
    return this.scoped.findDeletedPage(page);
  }

  create(values: Partial<Contact>): Promise<Contact> {
    return this.scoped.create(values);
  }

  save(contact: Contact): Promise<Contact> {
    return this.scoped.save(contact);
  }

  async saveMany(contacts: Contact[]): Promise<void> {
    const tenantId = this.scoped.tenantId();
    await this.orm.save(
      contacts.filter(contact => contact.tenantId === tenantId)
    );
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  async softDeleteMany(ids: string[]): Promise<void> {
    if (!ids.length) return;
    await this.orm.softDelete(this.scoped.scopedWhere({ id: In(ids) }));
  }

  restore(id: string): Promise<void> {
    return this.scoped.restore(id);
  }

  deletedAt(id: string): Promise<Date | null> {
    return this.scoped.deletedAt(id);
  }

  async touchActivity(id: string, at: Date): Promise<void> {
    await this.orm.update(
      { id, tenantId: this.scoped.tenantId() },
      { lastActivityAt: at }
    );
  }

  async movePeople(
    fromOrganizationId: string,
    toOrganizationId: string
  ): Promise<void> {
    await this.orm.update(
      { organizationId: fromOrganizationId, tenantId: this.scoped.tenantId() },
      { organizationId: toOrganizationId }
    );
  }

  private filtered(filter: ContactListFilter): SelectQueryBuilder<Contact> {
    const query = this.scoped.scopedQuery(ALIAS);
    if (filter.search) {
      const term = `%${filter.search.trim()}%`;
      query.andWhere(
        new Brackets(match => {
          match
            .where(`${ALIAS}.name ILIKE :term`, { term })
            .orWhere(`array_to_string(${ALIAS}.phones, ' ') ILIKE :term`, {
              term,
            })
            .orWhere(`array_to_string(${ALIAS}.emails, ' ') ILIKE :term`, {
              term,
            });
        })
      );
    }
    if (filter.type)
      query.andWhere(`${ALIAS}.type = :type`, { type: filter.type });
    if (filter.lifecycleStage) {
      query.andWhere(`${ALIAS}.lifecycleStage = :stage`, {
        stage: filter.lifecycleStage,
      });
    }
    if (filter.tag)
      query.andWhere(`:tag = ANY(${ALIAS}.tags)`, { tag: filter.tag });
    if (filter.role)
      query.andWhere(`:role = ANY(${ALIAS}.roles)`, { role: filter.role });
    if (filter.ownerUserId) {
      query.andWhere(`${ALIAS}.ownerUserId = :ownerUserId`, {
        ownerUserId: filter.ownerUserId,
      });
    }
    if (filter.organizationId) {
      query.andWhere(`${ALIAS}.organizationId = :organizationId`, {
        organizationId: filter.organizationId,
      });
    }
    if (filter.city)
      query.andWhere(`${ALIAS}.city = :city`, { city: filter.city });
    if (filter.source)
      query.andWhere(`${ALIAS}.source = :source`, { source: filter.source });
    if (filter.createdFrom)
      query.andWhere(`${ALIAS}.createdAt >= :from`, {
        from: filter.createdFrom,
      });
    if (filter.createdTo)
      query.andWhere(`${ALIAS}.createdAt < :to`, { to: filter.createdTo });
    return query;
  }
}
