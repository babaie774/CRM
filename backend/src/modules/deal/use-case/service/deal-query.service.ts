import { Page } from '@modules/base/repository/domain/interface';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  DEAL_BOARD_COLUMN_LIMIT,
  DEAL_HISTORY_LIMIT,
} from '../../domain/constant';
import { Deal } from '../../domain/entity';
import {
  DEAL_REPOSITORY_TOKEN,
  DealRepositoryPort,
} from '../../domain/interface';
import { isStaleDeal } from '../../domain/util';
import {
  BoardResponseDto,
  DealHistoryResponseDto,
  DealListQueryRequestDto,
  DealNames,
  DealResponseDto,
} from '../dto';

import { PipelineService } from './pipeline.service';

/** Board, table and history reads (05.03, 05.04, 05.10, 05.12). */
@Injectable()
export class DealQueryService {
  constructor(
    @Inject(DEAL_REPOSITORY_TOKEN) private readonly deals: DealRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly pipelines: PipelineService
  ) {}

  async findPage(
    query: DealListQueryRequestDto
  ): Promise<Page<DealResponseDto>> {
    const page = await this.deals.findPage(query, query.toPageRequest());
    return { ...page, items: await this.toResponses(page.items) };
  }

  async board(pipelineId: string | undefined): Promise<BoardResponseDto> {
    const pipeline = pipelineId
      ? await this.pipelines.getById(pipelineId)
      : await this.pipelines.getDefault();
    const stages = await this.pipelines.findStages([pipeline.id]);
    const totals = new Map(
      (await this.deals.totalsByStage(pipeline.id)).map(row => [
        row.stageId,
        row,
      ])
    );
    const cards = await Promise.all(
      stages.map(stage =>
        this.deals.findOpenInStage(stage.id, DEAL_BOARD_COLUMN_LIMIT)
      )
    );
    const responses = await this.toResponses(cards.flat());
    const now = new Date();
    return {
      pipelineId: pipeline.id,
      pipelineName: pipeline.name,
      columns: stages.map((stage, index) => ({
        stageId: stage.id,
        stageName: stage.name,
        probability: stage.probability,
        staleDays: stage.staleDays,
        count: totals.get(stage.id)?.count ?? 0,
        value: totals.get(stage.id)?.value ?? 0,
        staleCount: cards[index].filter(deal => isStaleDeal(deal, stage, now))
          .length,
        deals: responses.filter(response => response.stageId === stage.id),
      })),
    };
  }

  async history(deal: Deal): Promise<DealHistoryResponseDto[]> {
    const rows = await this.deals.findHistory(deal.id, DEAL_HISTORY_LIMIT);
    const names = await this.names(
      [deal],
      rows.map(row => row.actorUserId)
    );
    return rows.map(row => DealHistoryResponseDto.fromEntity(row, names));
  }

  async toResponses(deals: Deal[]): Promise<DealResponseDto[]> {
    const names = await this.names(deals, []);
    const now = new Date();
    return deals.map(deal => DealResponseDto.fromEntity(deal, names, now));
  }

  /** Contact, user and stage names; stages of every pipeline the deals sit in (history may name old stages). */
  private async names(
    deals: Deal[],
    extraUserIds: string[]
  ): Promise<DealNames> {
    const pipelineIds = Array.from(new Set(deals.map(deal => deal.pipelineId)));
    const [contacts, users, stages] = await Promise.all([
      this.contacts.findNames(deals.map(deal => deal.contactId)),
      this.users.findNames([
        ...deals.map(deal => deal.ownerUserId),
        ...extraUserIds,
      ]),
      this.pipelines.findStages(pipelineIds),
    ]);
    return {
      contacts,
      users,
      stages: new Map(stages.map(stage => [stage.id, stage])),
    };
  }
}
