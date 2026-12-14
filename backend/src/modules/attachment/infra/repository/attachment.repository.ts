import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';

import { Attachment } from '../../domain/entity';
import { AttachmentVisibility } from '../../domain/enum';
import {
  AttachmentRepositoryPort,
  AttachmentViewer,
} from '../../domain/interface';

const ALIAS = 'attachment';

@Injectable()
export class AttachmentRepository implements AttachmentRepositoryPort {
  private readonly scoped: TenantScopedRepository<Attachment>;

  constructor(
    @InjectRepository(Attachment) orm: Repository<Attachment>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findForRecord(
    relatedType: string,
    relatedId: string,
    viewer: AttachmentViewer,
    limit: number
  ): Promise<Attachment[]> {
    const visible = new Brackets(rule => {
      rule
        .where(`${ALIAS}.uploadedByUserId = :viewerId`, {
          viewerId: viewer.userId,
        })
        .orWhere(`${ALIAS}.visibility = :team`, {
          team: AttachmentVisibility.TEAM,
        });
      if (viewer.isManager) {
        rule.orWhere(`${ALIAS}.visibility = :managers`, {
          managers: AttachmentVisibility.MANAGERS,
        });
      }
    });
    return this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.relatedType = :relatedType`, { relatedType })
      .andWhere(`${ALIAS}.relatedId = :relatedId`, { relatedId })
      .andWhere(visible)
      .orderBy(`${ALIAS}.createdAt`, 'DESC')
      .take(limit)
      .getMany();
  }

  findById(id: string): Promise<Attachment | null> {
    return this.scoped.findById(id);
  }

  findPublished(
    relatedType: string,
    relatedId: string,
    limit: number
  ): Promise<Attachment[]> {
    return this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.relatedType = :relatedType`, { relatedType })
      .andWhere(`${ALIAS}.relatedId = :relatedId`, { relatedId })
      .andWhere(`${ALIAS}.isPortalVisible = true`)
      .orderBy(`${ALIAS}.createdAt`, 'DESC')
      .take(limit)
      .getMany();
  }

  save(attachment: Attachment): Promise<Attachment> {
    return this.scoped.save(attachment);
  }

  create(values: Partial<Attachment>): Promise<Attachment> {
    return this.scoped.create(values);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  async moveRecord(
    relatedType: string,
    fromId: string,
    toId: string
  ): Promise<void> {
    await this.scoped.orm.update(
      { tenantId: this.scoped.tenantId(), relatedType, relatedId: fromId },
      { relatedId: toId }
    );
  }

  async sumStoredBytes(): Promise<number> {
    const row = await this.scoped.orm
      .createQueryBuilder('file')
      .withDeleted()
      .select('COALESCE(SUM(file.size_bytes), 0)', 'total')
      .where('file.tenant_id = :tenantId', { tenantId: this.scoped.tenantId() })
      .getRawOne<{ total: string }>();
    return Number(row?.total ?? 0);
  }
}
