import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, LessThan, MoreThanOrEqual, Repository } from 'typeorm';

import { ErrorEvent } from '../../domain/entity';
import { ErrorSource } from '../../domain/enum';
import {
  ErrorEventRepositoryPort,
  ErrorInput,
  SourceCount,
} from '../../domain/interface';

interface CountRow {
  source: ErrorSource;
  events: string;
}

/** Error events of the whole platform; no business data (16.17). */
@Injectable()
export class ErrorEventRepository implements ErrorEventRepositoryPort {
  constructor(
    @InjectRepository(ErrorEvent)
    private readonly events: Repository<ErrorEvent>
  ) {}

  async record(fingerprint: string, input: ErrorInput): Promise<void> {
    await this.events.query(
      `INSERT INTO error_event
         (fingerprint, source, message, stack, method, route, app_version, last_seen_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now())
       ON CONFLICT (fingerprint) DO UPDATE SET
         count = error_event.count + 1,
         last_seen_at = now(),
         message = EXCLUDED.message,
         stack = COALESCE(EXCLUDED.stack, error_event.stack),
         app_version = COALESCE(EXCLUDED.app_version, error_event.app_version)`,
      [
        fingerprint,
        input.source,
        input.message,
        input.stack,
        input.method,
        input.route,
        input.appVersion,
      ]
    );
  }

  findToAlert(since: Date, alertedBefore: Date): Promise<ErrorEvent[]> {
    return this.events.find({
      where: [
        { lastSeenAt: MoreThanOrEqual(since), alertedAt: IsNull() },
        {
          lastSeenAt: MoreThanOrEqual(since),
          alertedAt: LessThan(alertedBefore),
        },
      ],
      order: { lastSeenAt: 'DESC' },
    });
  }

  async markAlerted(ids: string[], at: Date): Promise<void> {
    if (!ids.length) return;
    await this.events.update({ id: In(ids) }, { alertedAt: at });
  }

  async countSince(since: Date): Promise<SourceCount[]> {
    const rows = await this.events
      .createQueryBuilder('e')
      .select('e.source', 'source')
      .addSelect('COUNT(*)', 'events')
      .where('e.last_seen_at >= :since', { since })
      .groupBy('e.source')
      .getRawMany<CountRow>();
    return rows.map(row => ({
      source: row.source,
      events: Number(row.events),
    }));
  }
}
