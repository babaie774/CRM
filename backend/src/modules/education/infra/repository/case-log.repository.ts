import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThanOrEqual, Repository } from 'typeorm';

import { CaseEvent, CaseGoal, CaseService } from '../../domain/entity';
import { CaseLogRepositoryPort } from '../../domain/interface';

import { upsertRow } from './row-upsert.util';

/** A file's history, its given services and its monthly goals. */
@Injectable()
export class CaseLogRepository implements CaseLogRepositoryPort {
  private readonly events: TenantScopedRepository<CaseEvent>;
  private readonly services: TenantScopedRepository<CaseService>;
  private readonly goals: TenantScopedRepository<CaseGoal>;

  constructor(
    @InjectRepository(CaseEvent) events: Repository<CaseEvent>,
    @InjectRepository(CaseService) services: Repository<CaseService>,
    @InjectRepository(CaseGoal) goals: Repository<CaseGoal>,
    context: RequestContextService
  ) {
    this.events = new TenantScopedRepository(events, context);
    this.services = new TenantScopedRepository(services, context);
    this.goals = new TenantScopedRepository(goals, context);
  }

  addEvent(values: Partial<CaseEvent>): Promise<CaseEvent> {
    return this.events.create(values);
  }

  listEvents(caseId: string): Promise<CaseEvent[]> {
    return this.events.orm.find({
      where: this.events.scopedWhere({ caseId }),
      order: { createdAt: 'DESC' },
    });
  }

  addService(values: Partial<CaseService>): Promise<CaseService> {
    return this.services.create(values);
  }

  findService(caseId: string, id: string): Promise<CaseService | null> {
    return this.services.orm.findOne({
      where: this.services.scopedWhere({ caseId, id }),
    });
  }

  listServices(caseId: string): Promise<CaseService[]> {
    return this.services.orm.find({
      where: this.services.scopedWhere({ caseId }),
      order: { deliveredOn: 'DESC', createdAt: 'DESC' },
    });
  }

  listServicesSince(caseIds: string[], from: string): Promise<CaseService[]> {
    if (caseIds.length === 0) return Promise.resolve([]);
    return this.services.orm.find({
      where: this.services.scopedWhere({
        caseId: In(caseIds),
        deliveredOn: MoreThanOrEqual(from),
      }),
    });
  }

  listGoals(caseId: string): Promise<CaseGoal[]> {
    return this.goals.orm.find({
      where: this.goals.scopedWhere({ caseId }),
      order: { month: 'DESC', createdAt: 'ASC' },
    });
  }

  findGoal(caseId: string, id: string): Promise<CaseGoal | null> {
    return this.goals.orm.findOne({
      where: this.goals.scopedWhere({ caseId, id }),
    });
  }

  saveGoal(values: Partial<CaseGoal>): Promise<CaseGoal> {
    return upsertRow(this.goals, values);
  }
}
