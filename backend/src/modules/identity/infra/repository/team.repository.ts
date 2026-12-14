import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Team } from '../../domain/entity';
import { TeamRepositoryPort } from '../../domain/interface';

@Injectable()
export class TeamRepository implements TeamRepositoryPort {
  private readonly scoped: TenantScopedRepository<Team>;

  constructor(
    @InjectRepository(Team) private readonly orm: Repository<Team>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<Team[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere(),
      order: { name: 'ASC' },
    });
  }

  findById(id: string): Promise<Team | null> {
    return this.scoped.findById(id);
  }

  findByName(name: string): Promise<Team | null> {
    return this.orm.findOne({ where: this.scoped.scopedWhere({ name }) });
  }

  create(values: Partial<Team>): Promise<Team> {
    return this.scoped.create(values);
  }

  save(team: Team): Promise<Team> {
    return this.scoped.save(team);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}
