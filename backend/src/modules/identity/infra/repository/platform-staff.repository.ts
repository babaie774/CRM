import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { PlatformStaff } from '../../domain/entity';
import { PlatformStaffRepositoryPort } from '../../domain/interface';

@Injectable()
export class PlatformStaffRepository implements PlatformStaffRepositoryPort {
  constructor(
    @InjectRepository(PlatformStaff)
    private readonly orm: Repository<PlatformStaff>
  ) {}

  findForLogin(phone: string): Promise<PlatformStaff | null> {
    return this.orm
      .createQueryBuilder('staff')
      .addSelect('staff.passwordHash')
      .where('staff.phone = :phone', { phone })
      .getOne();
  }

  findById(id: string): Promise<PlatformStaff | null> {
    return this.orm.findOne({ where: { id } });
  }

  findByIds(ids: string[]): Promise<PlatformStaff[]> {
    return ids.length
      ? this.orm.find({ where: { id: In(ids) } })
      : Promise.resolve([]);
  }

  create(values: Partial<PlatformStaff>): Promise<PlatformStaff> {
    return this.orm.save(this.orm.create(values));
  }

  async markLoggedIn(id: string): Promise<void> {
    await this.orm.update({ id }, { lastLoginAt: new Date() });
  }
}
