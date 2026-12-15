import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { APPOINTMENT_ACTIVE_STATUSES } from '../../domain/constant';
import { Appointment } from '../../domain/entity';
import {
  AppointmentRangeFilter,
  AppointmentRepositoryPort,
} from '../../domain/interface';

const ALIAS = 'appointment';

@Injectable()
export class AppointmentRepository implements AppointmentRepositoryPort {
  private readonly scoped: TenantScopedRepository<Appointment>;

  constructor(
    @InjectRepository(Appointment) orm: Repository<Appointment>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findInRange(
    filter: AppointmentRangeFilter,
    limit: number
  ): Promise<Appointment[]> {
    const query = this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.startsAt < :to AND ${ALIAS}.endsAt > :from`, {
        from: filter.from,
        to: filter.to,
      });
    if (filter.providerUserId)
      query.andWhere(`${ALIAS}.providerUserId = :provider`, {
        provider: filter.providerUserId,
      });
    if (filter.contactId)
      query.andWhere(`${ALIAS}.contactId = :contactId`, {
        contactId: filter.contactId,
      });
    if (filter.status)
      query.andWhere(`${ALIAS}.status = :status`, { status: filter.status });
    return query.orderBy(`${ALIAS}.startsAt`, 'ASC').take(limit).getMany();
  }

  findBusy(
    providerUserIds: string[],
    from: Date,
    to: Date,
    limit: number
  ): Promise<Appointment[]> {
    if (!providerUserIds.length) return Promise.resolve([]);
    return this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.providerUserId IN (:...providers)`, {
        providers: providerUserIds,
      })
      .andWhere(`${ALIAS}.status IN (:...active)`, {
        active: APPOINTMENT_ACTIVE_STATUSES,
      })
      .andWhere(`${ALIAS}.startsAt < :to AND ${ALIAS}.endsAt > :from`, {
        from,
        to,
      })
      .orderBy(`${ALIAS}.startsAt`, 'ASC')
      .take(limit)
      .getMany();
  }

  findOverlapping(
    providerUserId: string,
    from: Date,
    to: Date,
    exceptId: string | null
  ): Promise<Appointment[]> {
    const query = this.scoped
      .scopedQuery(ALIAS)
      .andWhere(`${ALIAS}.providerUserId = :providerUserId`, { providerUserId })
      .andWhere(`${ALIAS}.status IN (:...active)`, {
        active: APPOINTMENT_ACTIVE_STATUSES,
      })
      .andWhere(`${ALIAS}.startsAt < :to AND ${ALIAS}.endsAt > :from`, {
        from,
        to,
      });
    if (exceptId) query.andWhere(`${ALIAS}.id <> :exceptId`, { exceptId });
    return query.getMany();
  }

  findById(id: string): Promise<Appointment | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<Appointment>): Promise<Appointment> {
    return this.scoped.create(values);
  }

  save(appointment: Appointment): Promise<Appointment> {
    return this.scoped.save(appointment);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.scoped.moveContact(fromId, toId);
  }
}
