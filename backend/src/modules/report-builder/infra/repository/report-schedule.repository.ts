import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ScheduleFrequency } from '../../domain/constant';
import { CustomReport } from '../../domain/entity';
import { ReportScheduleRepositoryPort } from '../../domain/interface';

/** Worker only: reads scheduled reports of every business, then marks them by id. */
@Injectable()
export class ReportScheduleRepository implements ReportScheduleRepositoryPort {
  constructor(
    @InjectRepository(CustomReport)
    private readonly orm: Repository<CustomReport>
  ) {}

  findScheduled(limit: number): Promise<CustomReport[]> {
    return this.orm
      .createQueryBuilder('report')
      .where('report.frequency <> :none', { none: ScheduleFrequency.NONE })
      .orderBy('report.lastSentAt', 'ASC', 'NULLS FIRST')
      .take(limit)
      .getMany();
  }

  async markSent(id: string, at: Date): Promise<void> {
    await this.orm.update({ id }, { lastSentAt: at });
  }
}
