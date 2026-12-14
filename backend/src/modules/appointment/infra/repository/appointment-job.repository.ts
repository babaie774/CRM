import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { APPOINTMENT_ACTIVE_STATUSES } from '../../domain/constant';
import { Appointment } from '../../domain/entity';
import { AppointmentJobRepositoryPort } from '../../domain/interface';

/** Cross-tenant queries for the worker. Never used by HTTP routes. */
@Injectable()
export class AppointmentJobRepository implements AppointmentJobRepositoryPort {
  constructor(
    @InjectRepository(Appointment)
    private readonly orm: Repository<Appointment>
  ) {}

  /** Due reminders of appointments that have not started yet. */
  findDueReminders(now: Date, limit: number): Promise<Appointment[]> {
    return this.orm
      .createQueryBuilder('appointment')
      .where('appointment.status IN (:...active)', {
        active: APPOINTMENT_ACTIVE_STATUSES,
      })
      .andWhere('appointment.reminderSentAt IS NULL')
      .andWhere(
        'appointment.remindAt <= :now AND appointment.startsAt > :now',
        {
          now,
        }
      )
      .orderBy('appointment.remindAt', 'ASC')
      .take(limit)
      .getMany();
  }

  async markReminderSent(ids: string[], at: Date): Promise<void> {
    if (ids.length)
      await this.orm.update({ id: In(ids) }, { reminderSentAt: at });
  }
}
