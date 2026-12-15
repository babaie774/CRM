import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  DEAL_DEFAULT_PROBABILITIES,
  DEAL_MESSAGES,
  PIPELINE_MAX_COUNT,
  STAGE_DEFAULT_STALE_DAYS,
} from '../../domain/constant';
import { Pipeline, PipelineStage } from '../../domain/entity';
import {
  DEAL_REPOSITORY_TOKEN,
  DealRepositoryPort,
  PIPELINE_REPOSITORY_TOKEN,
  PipelineRepositoryPort,
} from '../../domain/interface';
import { PipelineResponseDto, SavePipelineRequestDto } from '../dto';

/** Pipelines and their stages (05.01, 05.02). */
@Injectable()
export class PipelineService {
  constructor(
    @Inject(PIPELINE_REPOSITORY_TOKEN)
    private readonly pipelines: PipelineRepositoryPort,
    @Inject(DEAL_REPOSITORY_TOKEN) private readonly deals: DealRepositoryPort
  ) {}

  /** Every tenant starts with one ready pipeline, made on first use. */
  async findAll(): Promise<PipelineResponseDto[]> {
    let pipelines = await this.pipelines.findAll();
    if (!pipelines.length) {
      await this.createDefault();
      pipelines = await this.pipelines.findAll();
    }
    const stages = await this.pipelines.findStages(
      pipelines.map(pipeline => pipeline.id)
    );
    return pipelines.map(pipeline =>
      PipelineResponseDto.fromEntity(pipeline, stages)
    );
  }

  async getDefault(): Promise<Pipeline> {
    const pipelines = await this.pipelines.findAll();
    if (!pipelines.length) {
      return this.createDefault();
    }
    return pipelines.find(pipeline => pipeline.isDefault) ?? pipelines[0];
  }

  async getById(id: string): Promise<Pipeline> {
    const pipeline = await this.pipelines.findById(id);
    if (!pipeline) {
      throw AppException.notFound(DEAL_MESSAGES.PIPELINE_NOT_FOUND);
    }
    return pipeline;
  }

  findStages(pipelineIds: string[]): Promise<PipelineStage[]> {
    return this.pipelines.findStages(pipelineIds);
  }

  async create(input: SavePipelineRequestDto): Promise<PipelineResponseDto> {
    if ((await this.pipelines.count()) >= PIPELINE_MAX_COUNT) {
      throw AppException.badRequest(DEAL_MESSAGES.PIPELINE_LIMIT);
    }
    const saved = await this.pipelines.saveWithStages(
      {
        name: input.name.trim(),
        isDefault: input.isDefault ?? false,
        sortOrder: await this.pipelines.count(),
      },
      this.toStages(input)
    );
    return this.toResponse(saved);
  }

  async update(
    id: string,
    input: SavePipelineRequestDto
  ): Promise<PipelineResponseDto> {
    const pipeline = await this.getById(id);
    const current = await this.pipelines.findStages([id]);
    const keptIds = new Set(
      input.stages.map(stage => stage.id).filter(Boolean)
    );
    if (
      input.stages.some(
        stage => stage.id && !current.some(row => row.id === stage.id)
      )
    ) {
      throw AppException.badRequest(DEAL_MESSAGES.STAGE_NOT_IN_PIPELINE);
    }
    const removedIds = current
      .filter(stage => !keptIds.has(stage.id))
      .map(stage => stage.id);
    if ((await this.deals.countOpenInStages(removedIds)) > 0) {
      throw AppException.badRequest(DEAL_MESSAGES.STAGE_HAS_DEALS);
    }
    const saved = await this.pipelines.saveWithStages(
      {
        ...pipeline,
        name: input.name.trim(),
        isDefault: input.isDefault ?? pipeline.isDefault,
      },
      this.toStages(input)
    );
    return this.toResponse(saved);
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    if ((await this.pipelines.count()) <= 1) {
      throw AppException.badRequest(DEAL_MESSAGES.LAST_PIPELINE);
    }
    const stages = await this.pipelines.findStages([id]);
    if (
      (await this.deals.countOpenInStages(stages.map(stage => stage.id))) > 0
    ) {
      throw AppException.badRequest(DEAL_MESSAGES.PIPELINE_HAS_DEALS);
    }
    await this.pipelines.softDelete(id);
  }

  private createDefault(): Promise<Pipeline> {
    const names = DEAL_MESSAGES.DEFAULT_STAGE_NAMES.split('|');
    return this.pipelines.saveWithStages(
      {
        name: DEAL_MESSAGES.DEFAULT_PIPELINE_NAME,
        isDefault: true,
        sortOrder: 0,
      },
      names.map((name, index) => ({
        name,
        probability: DEAL_DEFAULT_PROBABILITIES[index] ?? 0,
        staleDays: STAGE_DEFAULT_STALE_DAYS,
        requiredFields: [],
      }))
    );
  }

  private toStages(input: SavePipelineRequestDto): Partial<PipelineStage>[] {
    if (!input.stages.length) {
      throw AppException.badRequest(DEAL_MESSAGES.STAGES_REQUIRED);
    }
    return input.stages.map(stage => ({
      ...(stage.id ? { id: stage.id } : {}),
      name: stage.name.trim(),
      probability: stage.probability ?? 0,
      staleDays: stage.staleDays ?? null,
      requiredFields: Array.from(new Set(stage.requiredFields ?? [])),
    }));
  }

  private async toResponse(pipeline: Pipeline): Promise<PipelineResponseDto> {
    const stages = await this.pipelines.findStages([pipeline.id]);
    return PipelineResponseDto.fromEntity(pipeline, stages);
  }
}
