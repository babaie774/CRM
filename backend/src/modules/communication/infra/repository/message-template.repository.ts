import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MessageTemplate } from '../../domain/entity';
import { MessageChannel } from '../../domain/enum';
import { MessageTemplateRepositoryPort } from '../../domain/interface';

@Injectable()
export class MessageTemplateRepository implements MessageTemplateRepositoryPort {
  private readonly scoped: TenantScopedRepository<MessageTemplate>;

  constructor(
    @InjectRepository(MessageTemplate) orm: Repository<MessageTemplate>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(channel: MessageChannel | undefined): Promise<MessageTemplate[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(channel ? { channel } : {}),
      order: { name: 'ASC' },
    });
  }

  findById(id: string): Promise<MessageTemplate | null> {
    return this.scoped.findById(id);
  }

  findByName(name: string): Promise<MessageTemplate | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ name }),
    });
  }

  create(values: Partial<MessageTemplate>): Promise<MessageTemplate> {
    return this.scoped.create(values);
  }

  save(template: MessageTemplate): Promise<MessageTemplate> {
    return this.scoped.save(template);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}
