import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { TICKET_ACTIVE_STATUSES } from '../../domain/constant';
import { Ticket } from '../../domain/entity';
import { TicketJobRepositoryPort } from '../../domain/interface';

/** Cross-tenant queries for the worker. Never used by HTTP routes. */
@Injectable()
export class TicketJobRepository implements TicketJobRepositoryPort {
  constructor(
    @InjectRepository(Ticket) private readonly orm: Repository<Ticket>
  ) {}

  findBreachedNotAlerted(now: Date, limit: number): Promise<Ticket[]> {
    return this.orm
      .createQueryBuilder('ticket')
      .where('ticket.status IN (:...active)', {
        active: TICKET_ACTIVE_STATUSES,
      })
      .andWhere('ticket.breachAlertedAt IS NULL')
      .andWhere(
        '(ticket.resolveDueAt < :now OR (ticket.firstRespondedAt IS NULL AND ticket.firstResponseDueAt < :now))',
        { now }
      )
      .orderBy('ticket.resolveDueAt', 'ASC')
      .take(limit)
      .getMany();
  }

  async markBreachAlerted(ids: string[], at: Date): Promise<void> {
    if (ids.length)
      await this.orm.update({ id: In(ids) }, { breachAlertedAt: at });
  }
}
