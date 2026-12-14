import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  SetupContribution,
  SetupInstallContext,
  SetupSampleRef,
} from '@modules/base/setup/domain/interface';
import {
  RegisteredSetupContributor,
  SetupRegistryService,
} from '@modules/base/setup/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { PIPELINE_MAX_COUNT } from '../../domain/constant';
import { DealStatus } from '../../domain/enum';
import {
  DEAL_REPOSITORY_TOKEN,
  DealRepositoryPort,
  PIPELINE_REPOSITORY_TOKEN,
  PipelineRepositoryPort,
} from '../../domain/interface';
import { PipelineService } from '../../use-case/service';

import { createdHistory } from './deal-history.util';
import { PIPELINE_SAMPLES } from './deal-setup.sample';

const KIND = 'deals';

/** The sales pipeline of a ready-made setup and sample deals on the sample contacts. */
@Injectable()
export class DealSetupContributor extends RegisteredSetupContributor {
  readonly kind = KIND;
  readonly packageKey = PackageKey.MARKETING;
  readonly order = 40;

  constructor(
    registry: SetupRegistryService,
    private readonly pipelineService: PipelineService,
    @Inject(PIPELINE_REPOSITORY_TOKEN)
    private readonly pipelines: PipelineRepositoryPort,
    @Inject(DEAL_REPOSITORY_TOKEN) private readonly deals: DealRepositoryPort,
    private readonly context: RequestContextService
  ) {
    super(registry);
  }

  async install(context: SetupInstallContext): Promise<SetupContribution> {
    const sample = PIPELINE_SAMPLES[context.industry];
    const existing = await this.pipelines.findAll();
    let pipeline = existing.find(row => row.name === sample.name);
    let added = 0;
    if (!pipeline) {
      if (existing.length >= PIPELINE_MAX_COUNT) {
        return { counts: { pipelines: 0 }, samples: [] };
      }
      const created = await this.pipelineService.create({
        name: sample.name,
        isDefault: existing.length === 0,
        stages: sample.stages,
      });
      pipeline = await this.pipelineService.getById(created.id);
      added = 1;
    }
    const samples = await this.addSampleDeals(context, pipeline.id);
    return {
      counts: { pipelines: added, sampleDeals: samples.length },
      samples,
    };
  }

  async removeSamples(ids: string[]): Promise<number> {
    let removed = 0;
    for (const id of ids) {
      if (!(await this.deals.findById(id))) continue;
      await this.deals.softDelete(id);
      removed += 1;
    }
    return removed;
  }

  private async addSampleDeals(
    context: SetupInstallContext,
    pipelineId: string
  ): Promise<SetupSampleRef[]> {
    if (!context.withSamples || !context.sampleContactIds.length) return [];
    const stages = (await this.pipelines.findStages([pipelineId])).sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
    const samples: SetupSampleRef[] = [];
    const now = new Date();
    const { deals } = PIPELINE_SAMPLES[context.industry];
    for (const [index, sample] of deals.entries()) {
      const contactId =
        context.sampleContactIds[index % context.sampleContactIds.length];
      const stage = stages[Math.min(sample.stage, stages.length - 1)];
      const deal = await this.deals.create({
        title: sample.title,
        contactId,
        pipelineId,
        stageId: stage.id,
        value: sample.value,
        probability: null,
        expectedCloseDate: null,
        status: DealStatus.OPEN,
        closedAt: null,
        lostReason: null,
        competitors: [],
        notes: null,
        stageEnteredAt: now,
        lastActivityAt: now,
        ownerUserId: this.context.getUserId(),
      });
      await this.deals.addHistory(
        createdHistory(deal.id, stage.id, this.context.getUserId())
      );
      samples.push({ kind: KIND, id: deal.id });
    }
    return samples;
  }
}
