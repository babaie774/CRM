import { ApiProperty } from '@nestjs/swagger';

import { Lead, LeadHistory, LeadLostReason } from '../../domain/entity';
import {
  LeadChannel,
  LeadHistoryKind,
  LeadQuality,
  LeadReadiness,
  LeadStatus,
  LeadTimeframe,
} from '../../domain/enum';
import { LeadUtm } from '../../domain/interface';
import { effectiveScore, isAssignmentHistory } from '../../domain/util';

export interface LeadNames {
  contacts: Map<string, string>;
  users: Map<string, string>;
  reasons: Map<string, string>;
}

export class LeadResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ enum: LeadStatus }) status!: LeadStatus;
  @ApiProperty({ enum: LeadQuality }) quality!: LeadQuality;
  @ApiProperty({ enum: LeadChannel }) channel!: LeadChannel;
  @ApiProperty({ nullable: true }) source!: string | null;
  @ApiProperty({ nullable: true }) campaignId!: string | null;
  @ApiProperty({ nullable: true, type: Object }) utm!: LeadUtm | null;
  @ApiProperty({ nullable: true }) referrerContactId!: string | null;
  @ApiProperty({ nullable: true }) referrerName!: string | null;
  @ApiProperty({ nullable: true }) city!: string | null;
  @ApiProperty({ nullable: true }) topic!: string | null;
  @ApiProperty({ nullable: true }) need!: string | null;
  @ApiProperty({ type: [String] }) interestProductIds!: string[];
  @ApiProperty({ type: [String] }) objections!: string[];
  @ApiProperty({ nullable: true, description: 'Rials.' }) budget!:
    number | null;
  @ApiProperty({ enum: LeadTimeframe, nullable: true })
  timeframe!: LeadTimeframe | null;
  @ApiProperty({ enum: LeadReadiness, nullable: true })
  readiness!: LeadReadiness | null;
  @ApiProperty({ nullable: true }) manualScore!: number | null;
  @ApiProperty() autoScore!: number;
  @ApiProperty({ description: 'Manual score when set, else the rules score.' })
  score!: number;
  @ApiProperty({ nullable: true }) ownerUserId!: string | null;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ nullable: true }) assignedAt!: string | null;
  @ApiProperty({ nullable: true }) firstResponseAt!: string | null;
  @ApiProperty({ nullable: true }) lostReasonId!: string | null;
  @ApiProperty({ nullable: true }) lostReason!: string | null;
  @ApiProperty({ nullable: true }) lostNote!: string | null;
  @ApiProperty({ nullable: true }) closedAt!: string | null;
  @ApiProperty() isReturning!: boolean;
  @ApiProperty() createdAt!: string;

  static fromEntity(lead: Lead, names: LeadNames): LeadResponseDto {
    const iso = (value: Date | null) => value?.toISOString() ?? null;
    return {
      id: lead.id,
      contactId: lead.contactId,
      contactName: names.contacts.get(lead.contactId) ?? null,
      status: lead.status,
      quality: lead.quality,
      channel: lead.channel,
      source: lead.source,
      campaignId: lead.campaignId,
      utm: lead.utm,
      referrerContactId: lead.referrerContactId,
      referrerName: lead.referrerContactId
        ? (names.contacts.get(lead.referrerContactId) ?? null)
        : null,
      city: lead.city,
      topic: lead.topic,
      need: lead.need,
      interestProductIds: lead.interestProductIds,
      objections: lead.objections,
      budget: lead.budget,
      timeframe: lead.timeframe,
      readiness: lead.readiness,
      manualScore: lead.manualScore,
      autoScore: lead.autoScore,
      score: effectiveScore(lead.manualScore, lead.autoScore),
      ownerUserId: lead.ownerUserId,
      ownerName: lead.ownerUserId
        ? (names.users.get(lead.ownerUserId) ?? null)
        : null,
      assignedAt: iso(lead.assignedAt),
      firstResponseAt: iso(lead.firstResponseAt),
      lostReasonId: lead.lostReasonId,
      lostReason: lead.lostReasonId
        ? (names.reasons.get(lead.lostReasonId) ?? null)
        : null,
      lostNote: lead.lostNote,
      closedAt: iso(lead.closedAt),
      isReturning: lead.isReturning,
      createdAt: lead.createdAt.toISOString(),
    };
  }
}

export class LeadHistoryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: LeadHistoryKind }) kind!: LeadHistoryKind;
  @ApiProperty({
    nullable: true,
    description: 'A status, or a user name for assignments.',
  })
  fromValue!: string | null;
  @ApiProperty({ nullable: true }) toValue!: string | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ nullable: true, description: 'null: the system.' })
  actorName!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    row: LeadHistory,
    users: Map<string, string>
  ): LeadHistoryResponseDto {
    const isAssignment = isAssignmentHistory(row.kind);
    const show = (value: string | null) =>
      value && isAssignment ? (users.get(value) ?? null) : value;
    return {
      id: row.id,
      kind: row.kind,
      fromValue: show(row.fromValue),
      toValue: show(row.toValue),
      note: row.note,
      actorName: row.actorUserId ? (users.get(row.actorUserId) ?? null) : null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}

export class LostReasonResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() label!: string;
  @ApiProperty() sortOrder!: number;
  @ApiProperty() isActive!: boolean;

  static fromEntity(reason: LeadLostReason): LostReasonResponseDto {
    return {
      id: reason.id,
      label: reason.label,
      sortOrder: reason.sortOrder,
      isActive: reason.isActive,
    };
  }
}

export class TransferResultResponseDto {
  @ApiProperty() moved!: number;
}
