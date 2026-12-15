import { ApiProperty } from '@nestjs/swagger';

import { Deal, DealHistory, PipelineStage } from '../../domain/entity';
import { DealHistoryAction, DealStatus } from '../../domain/enum';
import {
  daysIdle,
  daysInStage,
  effectiveProbability,
  isStaleDeal,
  weightedValue,
} from '../../domain/util';

export interface DealNames {
  contacts: Map<string, string>;
  users: Map<string, string>;
  stages: Map<string, PipelineStage>;
}

export class DealResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() pipelineId!: string;
  @ApiProperty() stageId!: string;
  @ApiProperty({ nullable: true }) stageName!: string | null;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) value!: number | null;
  @ApiProperty({ nullable: true, description: 'Hand-set percent.' })
  probability!: number | null;
  @ApiProperty({ description: 'Hand-set percent, or the stage default.' })
  effectiveProbability!: number;
  @ApiProperty({ description: 'Value x probability, rials.' })
  weightedValue!: number;
  @ApiProperty({ nullable: true }) expectedCloseDate!: string | null;
  @ApiProperty({ enum: DealStatus }) status!: DealStatus;
  @ApiProperty({ nullable: true }) lostReason!: string | null;
  @ApiProperty({ nullable: true }) closedAt!: string | null;
  @ApiProperty() stageEnteredAt!: string;
  @ApiProperty({ description: 'Whole days in the current stage.' })
  daysInStage!: number;
  @ApiProperty({
    description: 'Whole days since the last move, edit or activity.',
  })
  daysIdle!: number;
  @ApiProperty() isStale!: boolean;
  @ApiProperty({ type: [String] }) competitors!: string[];
  @ApiProperty({ nullable: true }) notes!: string | null;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(deal: Deal, names: DealNames, now: Date): DealResponseDto {
    const stage = names.stages.get(deal.stageId);
    const isOpen = deal.status === DealStatus.OPEN;
    return {
      id: deal.id,
      title: deal.title,
      pipelineId: deal.pipelineId,
      stageId: deal.stageId,
      stageName: stage?.name ?? null,
      contactId: deal.contactId,
      contactName: names.contacts.get(deal.contactId) ?? null,
      value: deal.value,
      probability: deal.probability,
      effectiveProbability: effectiveProbability(deal, stage),
      weightedValue: weightedValue(deal, stage),
      expectedCloseDate: deal.expectedCloseDate,
      status: deal.status,
      lostReason: deal.lostReason,
      closedAt: deal.closedAt?.toISOString() ?? null,
      stageEnteredAt: deal.stageEnteredAt.toISOString(),
      daysInStage: daysInStage(deal, now),
      daysIdle: daysIdle(deal, now),
      isStale: isOpen && isStaleDeal(deal, stage, now),
      competitors: deal.competitors,
      notes: deal.notes,
      ownerUserId: deal.ownerUserId,
      ownerName: names.users.get(deal.ownerUserId) ?? null,
      createdAt: deal.createdAt.toISOString(),
    };
  }
}

export class BoardColumnResponseDto {
  @ApiProperty() stageId!: string;
  @ApiProperty() stageName!: string;
  @ApiProperty() probability!: number;
  @ApiProperty({ nullable: true }) staleDays!: number | null;
  @ApiProperty({
    description: 'All open deals in the stage, not only the cards sent.',
  })
  count!: number;
  @ApiProperty({ description: 'Sum of deal values in the stage, rials.' })
  value!: number;
  @ApiProperty() staleCount!: number;
  @ApiProperty({ type: [DealResponseDto] }) deals!: DealResponseDto[];
}

export class BoardResponseDto {
  @ApiProperty() pipelineId!: string;
  @ApiProperty() pipelineName!: string;
  @ApiProperty({ type: [BoardColumnResponseDto] })
  columns!: BoardColumnResponseDto[];
}

export class DealHistoryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: DealHistoryAction }) action!: DealHistoryAction;
  @ApiProperty({ nullable: true }) fromStageName!: string | null;
  @ApiProperty({ nullable: true }) toStageName!: string | null;
  @ApiProperty({
    nullable: true,
    description: 'Whole days spent in the stage it left.',
  })
  daysInStage!: number | null;
  @ApiProperty({ nullable: true }) reason!: string | null;
  @ApiProperty({ nullable: true }) actorName!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    row: DealHistory,
    names: DealNames
  ): DealHistoryResponseDto {
    const secondsInDay = 86_400;
    return {
      id: row.id,
      action: row.action,
      fromStageName: row.fromStageId
        ? (names.stages.get(row.fromStageId)?.name ?? null)
        : null,
      toStageName: row.toStageId
        ? (names.stages.get(row.toStageId)?.name ?? null)
        : null,
      daysInStage:
        row.secondsInStage === null
          ? null
          : Math.floor(row.secondsInStage / secondsInDay),
      reason: row.reason,
      actorName: names.users.get(row.actorUserId) ?? null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
