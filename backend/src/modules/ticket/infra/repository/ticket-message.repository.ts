import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TicketMessage } from '../../domain/entity';
import { TicketMessageRepositoryPort } from '../../domain/interface';

@Injectable()
export class TicketMessageRepository implements TicketMessageRepositoryPort {
  private readonly scoped: TenantScopedRepository<TicketMessage>;

  constructor(
    @InjectRepository(TicketMessage) orm: Repository<TicketMessage>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findForTicket(
    ticketId: string,
    shouldIncludeInternal: boolean
  ): Promise<TicketMessage[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(
        shouldIncludeInternal ? { ticketId } : { ticketId, isInternal: false }
      ),
      order: { createdAt: 'ASC' },
    });
  }

  create(values: Partial<TicketMessage>): Promise<TicketMessage> {
    return this.scoped.create(values);
  }
}
