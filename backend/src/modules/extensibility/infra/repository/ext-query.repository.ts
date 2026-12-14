import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { BOOKING_LIST_MAX } from '../../domain/constant';
import {
  ObjectRecord,
  RecordLink,
  ResourceBooking,
  SharedResource,
} from '../../domain/entity';
import { BookingStatus } from '../../domain/enum';
import { BookingWindow, ExtQueryPort } from '../../domain/interface';

@Injectable()
export class ExtQueryRepository implements ExtQueryPort {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly context: RequestContextService
  ) {}

  async schemaUse(
    typeId: string
  ): Promise<{ usedFields: Set<string>; usedStates: Set<string> }> {
    const tenantId = this.context.getTenantId();
    const records = this.dataSource.getRepository(ObjectRecord);
    const fields: { key: string }[] = await this.dataSource.query(
      `SELECT DISTINCT f.key AS key
         FROM object_record r, jsonb_each(r.data) f
        WHERE r.tenant_id = $1 AND r.type_id = $2
          AND r.deleted_at IS NULL AND f.value <> 'null'::jsonb`,
      [tenantId, typeId]
    );
    const states: { state: string }[] = await records
      .createQueryBuilder('r')
      .select('DISTINCT r.state', 'state')
      .where('r.tenant_id = :tenantId AND r.type_id = :typeId', {
        tenantId,
        typeId,
      })
      .andWhere('r.deleted_at IS NULL')
      .getRawMany();
    return {
      usedFields: new Set(fields.map(row => row.key)),
      usedStates: new Set(states.map(row => row.state)),
    };
  }

  countLinks(
    relationTypeId: string,
    side: 'from' | 'to',
    recordId: string
  ): Promise<number> {
    return this.dataSource.getRepository(RecordLink).count({
      where: {
        tenantId: this.context.getTenantId(),
        relationTypeId,
        ...(side === 'from' ? { fromId: recordId } : { toId: recordId }),
      },
    });
  }

  bookingsIn(window: BookingWindow): Promise<ResourceBooking[]> {
    const query = this.dataSource
      .getRepository(ResourceBooking)
      .createQueryBuilder('b')
      .where('b.tenant_id = :tenantId', {
        tenantId: this.context.getTenantId(),
      })
      .andWhere('b.status = :status', { status: BookingStatus.BOOKED })
      .andWhere('b.starts_at < :to AND b.ends_at > :from', {
        from: window.from,
        to: window.to,
      })
      .orderBy('b.starts_at', 'ASC')
      .take(BOOKING_LIST_MAX);
    if (window.resourceId) {
      query.andWhere(':resourceId = ANY(b.resource_ids)', {
        resourceId: window.resourceId,
      });
    }
    return query.getMany();
  }

  bookIfFree(
    booking: Partial<ResourceBooking>
  ): Promise<{ booking: ResourceBooking | null; clashes: SharedResource[] }> {
    const tenantId = this.context.getTenantId();
    const ids = booking.resourceIds ?? [];
    return this.dataSource.transaction(async manager => {
      const resources = await manager
        .getRepository(SharedResource)
        .createQueryBuilder('s')
        .setLock('pessimistic_write')
        .where('s.tenant_id = :tenantId AND s.id IN (:...ids)', {
          tenantId,
          ids,
        })
        .orderBy('s.id', 'ASC')
        .getMany();
      const overlapping = await manager
        .getRepository(ResourceBooking)
        .createQueryBuilder('b')
        .where('b.tenant_id = :tenantId', { tenantId })
        .andWhere('b.status = :status', { status: BookingStatus.BOOKED })
        .andWhere('b.resource_ids && :ids::uuid[]', { ids })
        .andWhere('b.starts_at < :to AND b.ends_at > :from', {
          from: booking.startsAt,
          to: booking.endsAt,
        })
        .getMany();
      const busy = new Set(overlapping.flatMap(row => row.resourceIds));
      const clashes = resources.filter(resource => busy.has(resource.id));
      if (clashes.length > 0) return { booking: null, clashes };
      const repository = manager.getRepository(ResourceBooking);
      const saved = await repository.save(
        repository.create({ ...booking, tenantId })
      );
      return { booking: saved, clashes: [] };
    });
  }
}
