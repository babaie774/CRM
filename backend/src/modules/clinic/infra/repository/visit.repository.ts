import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import {
  ClinicAccessLog,
  ClinicRecord,
  ClinicVisit,
} from '../../domain/entity';
import { VisitStatus } from '../../domain/enum';
import { VisitDayFilter, VisitRepositoryPort } from '../../domain/interface';

/** Visits, clinical notes and the clinical access log. */
@Injectable()
export class VisitRepository implements VisitRepositoryPort {
  private readonly visits: TenantScopedRepository<ClinicVisit>;
  private readonly records: TenantScopedRepository<ClinicRecord>;
  private readonly logs: TenantScopedRepository<ClinicAccessLog>;

  constructor(
    @InjectRepository(ClinicVisit) visits: Repository<ClinicVisit>,
    @InjectRepository(ClinicRecord) records: Repository<ClinicRecord>,
    @InjectRepository(ClinicAccessLog) logs: Repository<ClinicAccessLog>,
    context: RequestContextService
  ) {
    this.visits = new TenantScopedRepository(visits, context);
    this.records = new TenantScopedRepository(records, context);
    this.logs = new TenantScopedRepository(logs, context);
  }

  createVisit(values: Partial<ClinicVisit>): Promise<ClinicVisit> {
    return this.visits.create(values);
  }

  saveVisit(row: ClinicVisit): Promise<ClinicVisit> {
    return this.visits.save(row);
  }

  findVisit(id: string): Promise<ClinicVisit | null> {
    return this.visits.findById(id);
  }

  listDay(filter: VisitDayFilter): Promise<ClinicVisit[]> {
    return this.visits.orm.find({
      where: this.visits.scopedWhere({
        visitDay: filter.day,
        ...(filter.doctorUserId ? { doctorUserId: filter.doctorUserId } : {}),
      }),
      order: { checkedInAt: 'ASC' },
    });
  }

  listByContact(contactId: string, limit: number): Promise<ClinicVisit[]> {
    return this.visits.orm.find({
      where: this.visits.scopedWhere({ contactId }),
      order: { checkedInAt: 'DESC' },
      take: limit,
    });
  }

  listCheckout(limit: number): Promise<ClinicVisit[]> {
    return this.visits.orm.find({
      where: this.visits.scopedWhere({ status: In([VisitStatus.CHECKOUT]) }),
      order: { endedAt: 'ASC' },
      take: limit,
    });
  }

  findRecord(visitId: string): Promise<ClinicRecord | null> {
    return this.records.orm.findOne({
      where: this.records.scopedWhere({ visitId }),
    });
  }

  async saveRecord(values: Partial<ClinicRecord>): Promise<ClinicRecord> {
    const current = values.visitId
      ? await this.findRecord(values.visitId)
      : null;
    if (!current) return this.records.create(values);
    return this.records.save(Object.assign(current, values));
  }

  listRecords(contactId: string): Promise<ClinicRecord[]> {
    return this.records.orm.find({
      where: this.records.scopedWhere({ contactId }),
      order: { createdAt: 'DESC' },
    });
  }

  async addAccessLog(values: Partial<ClinicAccessLog>): Promise<void> {
    await this.logs.create(values);
  }

  listAccessLog(contactId: string, limit: number): Promise<ClinicAccessLog[]> {
    return this.logs.orm.find({
      where: this.logs.scopedWhere({ contactId }),
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
