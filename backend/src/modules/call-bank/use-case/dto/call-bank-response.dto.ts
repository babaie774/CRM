import { ApiProperty } from '@nestjs/swagger';

import {
  CallAttempt,
  CallBankDnc,
  CallBankRecord,
  CallList,
} from '../../domain/entity';
import { BankRecordStatus, CallListKind } from '../../domain/enum';
import {
  ImportResult,
  ListField,
  ListStats,
  OutcomeCode,
  RecordData,
} from '../../domain/interface';

type NameOf = (id: string | null) => string | null;

export class CallListResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: CallListKind }) kind!: CallListKind;
  @ApiProperty() fields!: ListField[];
  @ApiProperty() codes!: OutcomeCode[];
  @ApiProperty() lockMinutes!: number;
  @ApiProperty() round!: number;
  @ApiProperty() isAssignToCaller!: boolean;
  @ApiProperty() isArchived!: boolean;
  @ApiProperty() createdAt!: Date;

  static fromEntity(row: CallList): CallListResponseDto {
    return {
      id: row.id,
      name: row.name,
      kind: row.kind,
      fields: row.fields,
      codes: row.codes,
      lockMinutes: row.lockMinutes,
      round: row.round,
      isAssignToCaller: row.isAssignToCaller,
      isArchived: row.isArchived,
      createdAt: row.createdAt,
    };
  }
}

export class ListStatsResponseDto implements ListStats {
  @ApiProperty() pool!: number;
  @ApiProperty() active!: number;
  @ApiProperty() called!: number;
  @ApiProperty() closed!: number;
  @ApiProperty() sales!: number;
  @ApiProperty() dnc!: number;
  @ApiProperty({ description: 'Active and not called in this round.' })
  notCalled!: number;
  @ApiProperty() everCalled!: number;
  @ApiProperty() total!: number;
}

export class ImportResultResponseDto implements ImportResult {
  @ApiProperty() inserted!: number;
  @ApiProperty({ description: 'Phone already in the bank.' })
  duplicates!: number;
  @ApiProperty({ description: 'No usable phone.' }) invalid!: number;
  @ApiProperty({ description: 'On the do-not-call list.' }) blocked!: number;
}

export class CountResponseDto {
  @ApiProperty() total!: number;
}

export class BankRecordResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() listId!: string;
  @ApiProperty() phone!: string;
  @ApiProperty({ nullable: true }) name!: string | null;
  @ApiProperty({ nullable: true }) parentPhone!: string | null;
  @ApiProperty({ nullable: true }) city!: string | null;
  @ApiProperty() data!: RecordData;
  @ApiProperty({ enum: BankRecordStatus }) status!: BankRecordStatus;
  @ApiProperty() round!: number;
  @ApiProperty() attempts!: number;
  @ApiProperty({ nullable: true }) lastCode!: string | null;
  @ApiProperty({ nullable: true }) lastCalledAt!: Date | null;
  @ApiProperty({ nullable: true }) nextCallAt!: Date | null;
  @ApiProperty({ nullable: true }) lockedByName!: string | null;
  @ApiProperty({ nullable: true }) lockedUntil!: Date | null;
  @ApiProperty({ nullable: true }) leadId!: string | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    row: CallBankRecord,
    userName: NameOf,
    now: Date
  ): BankRecordResponseDto {
    const isLocked = Boolean(row.lockedUntil && row.lockedUntil > now);
    return {
      id: row.id,
      listId: row.listId,
      phone: row.phone,
      name: row.name,
      parentPhone: row.parentPhone,
      city: row.city,
      data: row.data,
      status: row.status,
      round: row.round,
      attempts: row.attempts,
      lastCode: row.lastCode,
      lastCalledAt: row.lastCalledAt,
      nextCallAt: row.nextCallAt,
      lockedByName: isLocked ? userName(row.lockedByUserId) : null,
      lockedUntil: isLocked ? row.lockedUntil : null,
      leadId: row.leadId,
      createdAt: row.createdAt,
    };
  }
}

export class CallAttemptResponseDto {
  @ApiProperty() code!: string;
  @ApiProperty() codeLabel!: string;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty() round!: number;
  @ApiProperty() at!: Date;

  static fromEntity(
    row: CallAttempt,
    userName: NameOf
  ): CallAttemptResponseDto {
    return {
      code: row.code,
      codeLabel: row.codeLabel,
      note: row.note,
      userName: userName(row.userId),
      round: row.round,
      at: row.createdAt,
    };
  }
}

export class RecordDetailResponseDto {
  @ApiProperty() record!: BankRecordResponseDto;
  @ApiProperty() list!: CallListResponseDto;
  @ApiProperty({ type: [CallAttemptResponseDto] })
  attempts!: CallAttemptResponseDto[];
  @ApiProperty({ description: 'The record is held by me now.' })
  isMine!: boolean;
}

export class ResultResponseDto {
  @ApiProperty() record!: BankRecordResponseDto;
  @ApiProperty({ nullable: true }) leadId!: string | null;
  @ApiProperty({ nullable: true }) taskId!: string | null;
}

export class HandoverResponseDto {
  @ApiProperty() leads!: number;
  @ApiProperty() tasks!: number;
  @ApiProperty() locks!: number;
}

export class DncResponseDto {
  @ApiProperty() phone!: string;
  @ApiProperty() reason!: string;
  @ApiProperty() createdAt!: Date;

  static fromEntity(row: CallBankDnc): DncResponseDto {
    return { phone: row.phone, reason: row.reason, createdAt: row.createdAt };
  }
}
