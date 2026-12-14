import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';

import { Pipeline, PipelineStage } from '../../domain/entity';
import { PipelineRepositoryPort } from '../../domain/interface';

@Injectable()
export class PipelineRepository implements PipelineRepositoryPort {
  private readonly scoped: TenantScopedRepository<Pipeline>;

  constructor(
    @InjectRepository(Pipeline) private readonly orm: Repository<Pipeline>,
    @InjectRepository(PipelineStage)
    private readonly stages: Repository<PipelineStage>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<Pipeline[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere(),
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  findById(id: string): Promise<Pipeline | null> {
    return this.scoped.findById(id);
  }

  findStages(pipelineIds: string[]): Promise<PipelineStage[]> {
    if (!pipelineIds.length) return Promise.resolve([]);
    return this.stages.find({
      where: { tenantId: this.scoped.tenantId(), pipelineId: In(pipelineIds) },
      order: { sortOrder: 'ASC' },
    });
  }

  saveWithStages(
    pipeline: Partial<Pipeline>,
    stages: Partial<PipelineStage>[]
  ): Promise<Pipeline> {
    const tenantId = this.scoped.tenantId();
    return this.orm.manager.transaction(async manager => {
      if (pipeline.isDefault) {
        await manager.update(
          Pipeline,
          { tenantId, isDefault: true },
          { isDefault: false }
        );
      }
      const saved = await manager.save(
        Pipeline,
        manager.create(Pipeline, { ...pipeline, tenantId })
      );
      const keepIds = stages
        .map(stage => stage.id)
        .filter((id): id is string => Boolean(id));
      await manager.softDelete(PipelineStage, {
        tenantId,
        pipelineId: saved.id,
        ...(keepIds.length ? { id: Not(In(keepIds)) } : {}),
      });
      await manager.save(
        PipelineStage,
        stages.map((stage, index) =>
          manager.create(PipelineStage, {
            ...stage,
            tenantId,
            pipelineId: saved.id,
            sortOrder: index,
          })
        )
      );
      return saved;
    });
  }

  async softDelete(id: string): Promise<void> {
    const tenantId = this.scoped.tenantId();
    await this.orm.manager.transaction(async manager => {
      await manager.softDelete(PipelineStage, { tenantId, pipelineId: id });
      await manager.softDelete(Pipeline, { tenantId, id });
    });
  }

  count(): Promise<number> {
    return this.orm.count({ where: this.scoped.scopedWhere() });
  }
}
