import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Cheque } from '../../domain/entity';
import { ChequeJobRepositoryPort } from '../../domain/interface';
import { OPEN_STATUSES } from '../../domain/util';

/** Worker only: reads due cheques of every business, then marks them by id. */
@Injectable()
export class ChequeJobRepository implements ChequeJobRepositoryPort {
  constructor(
    @InjectRepository(Cheque) private readonly orm: Repository<Cheque>
  ) {}

  findDueForReminder(dueOnOrBefore: string, limit: number): Promise<Cheque[]> {
    return this.orm
      .createQueryBuilder('cheque')
      .where('cheque.reminderSentAt IS NULL')
      .andWhere('cheque.status IN (:...open)', { open: OPEN_STATUSES })
      .andWhere('cheque.dueDate <= :due', { due: dueOnOrBefore })
      .orderBy('cheque.dueDate', 'ASC')
      .take(limit)
      .getMany();
  }

  async markReminderSent(ids: string[], at: Date): Promise<void> {
    if (ids.length)
      await this.orm.update({ id: In(ids) }, { reminderSentAt: at });
  }
}
