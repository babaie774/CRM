import { ApiProperty } from '@nestjs/swagger';

import { CallCenterSettings, CallRecord } from '../../domain/entity';
import { CallDirection, CallOutcome, CallStatus } from '../../domain/enum';
import { CallExtension, CallStatsRow } from '../../domain/interface';

export class CallExtensionResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty() extension!: string;
}

export class CallCenterSettingsResponseDto {
  @ApiProperty({
    description: 'Secret part of POST /public/telephony/{token}/events.',
  })
  webhookToken!: string;
  @ApiProperty({ nullable: true }) dialerUrl!: string | null;
  @ApiProperty() hasDialerToken!: boolean;
  @ApiProperty({ type: [CallExtensionResponseDto] })
  extensions!: CallExtension[];
  @ApiProperty() missedFollowUpHours!: number;
  @ApiProperty() collisionMinutes!: number;
  @ApiProperty() isRecordingEnabled!: boolean;
  @ApiProperty({ nullable: true }) recordingRetentionDays!: number | null;
  @ApiProperty({ nullable: true }) recordingNotice!: string | null;

  static fromEntity(
    row: CallCenterSettings,
    hasDialerToken: boolean
  ): CallCenterSettingsResponseDto {
    return {
      webhookToken: row.webhookToken,
      dialerUrl: row.dialerUrl,
      hasDialerToken,
      extensions: row.extensions,
      missedFollowUpHours: row.missedFollowUpHours,
      collisionMinutes: row.collisionMinutes,
      isRecordingEnabled: row.isRecordingEnabled,
      recordingRetentionDays: row.recordingRetentionDays,
      recordingNotice: row.recordingNotice,
    };
  }
}

export interface CallNames {
  userName: string | null;
  contactName: string | null;
}

export class CallResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: CallDirection }) direction!: CallDirection;
  @ApiProperty({ enum: CallStatus }) status!: CallStatus;
  @ApiProperty() fromNumber!: string;
  @ApiProperty() toNumber!: string;
  @ApiProperty() customerNumber!: string;
  @ApiProperty({ nullable: true }) extension!: string | null;
  @ApiProperty({ nullable: true }) userId!: string | null;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty({ nullable: true }) contactId!: string | null;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) leadId!: string | null;
  @ApiProperty() startedAt!: string;
  @ApiProperty({ nullable: true }) answeredAt!: string | null;
  @ApiProperty({ nullable: true }) endedAt!: string | null;
  @ApiProperty({ nullable: true }) waitSeconds!: number | null;
  @ApiProperty({ nullable: true }) talkSeconds!: number | null;
  @ApiProperty({
    description:
      'A recording link is kept; open it with GET /calls/{id}/recording.',
  })
  hasRecording!: boolean;
  @ApiProperty({ nullable: true }) recordingPurgedAt!: string | null;
  @ApiProperty({ enum: CallOutcome, nullable: true })
  outcome!: CallOutcome | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ nullable: true }) resultAt!: string | null;
  @ApiProperty({ nullable: true }) followUpTaskId!: string | null;
  @ApiProperty({ nullable: true }) transferredFromUserId!: string | null;

  static fromEntity(row: CallRecord, names: CallNames): CallResponseDto {
    const iso = (value: Date | null) => value?.toISOString() ?? null;
    return {
      id: row.id,
      direction: row.direction,
      status: row.status,
      fromNumber: row.fromNumber,
      toNumber: row.toNumber,
      customerNumber: row.customerNumber,
      extension: row.extension,
      userId: row.userId,
      userName: names.userName,
      contactId: row.contactId,
      contactName: names.contactName,
      leadId: row.leadId,
      startedAt: row.startedAt.toISOString(),
      answeredAt: iso(row.answeredAt),
      endedAt: iso(row.endedAt),
      waitSeconds: row.waitSeconds,
      talkSeconds: row.talkSeconds,
      hasRecording: row.recordingUrl !== null,
      recordingPurgedAt: iso(row.recordingPurgedAt),
      outcome: row.outcome,
      note: row.note,
      resultAt: iso(row.resultAt),
      followUpTaskId: row.followUpTaskId,
      transferredFromUserId: row.transferredFromUserId,
    };
  }
}

export class CallStatsResponseDto {
  @ApiProperty({ nullable: true }) userId!: string | null;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty() total!: number;
  @ApiProperty() inbound!: number;
  @ApiProperty() outbound!: number;
  @ApiProperty() answered!: number;
  @ApiProperty() missed!: number;
  @ApiProperty({ nullable: true }) avgWaitSeconds!: number | null;
  @ApiProperty({ nullable: true }) avgTalkSeconds!: number | null;
  @ApiProperty() talkSeconds!: number;

  static fromRow(
    row: CallStatsRow,
    userName: string | null
  ): CallStatsResponseDto {
    return { ...row, userName };
  }
}

export class CallRecordingResponseDto {
  @ApiProperty() url!: string;
}

export class CallEventResponseDto {
  @ApiProperty({ nullable: true, description: 'The CRM call id.' })
  callId!: string | null;
}

export class CallLeadResponseDto {
  @ApiProperty() leadId!: string;
}
