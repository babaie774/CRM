import { ApiProperty } from '@nestjs/swagger';

import { AuditLog } from '../../domain/entity';
import { AuditAction } from '../../domain/enum';

export class AuditLogResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ nullable: true }) actorUserId!: string | null;
  @ApiProperty() entityType!: string;
  @ApiProperty({ nullable: true }) entityId!: string | null;
  @ApiProperty({ enum: AuditAction }) action!: AuditAction;
  @ApiProperty({ nullable: true }) fieldName!: string | null;
  @ApiProperty({ nullable: true }) oldValue!: string | null;
  @ApiProperty({ nullable: true }) newValue!: string | null;
  @ApiProperty({ nullable: true }) ipAddress!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(log: AuditLog): AuditLogResponseDto {
    return {
      id: log.id,
      actorUserId: log.actorUserId,
      entityType: log.entityType,
      entityId: log.entityId,
      action: log.action,
      fieldName: log.fieldName,
      oldValue: log.oldValue,
      newValue: log.newValue,
      ipAddress: log.ipAddress,
      createdAt: log.createdAt.toISOString(),
    };
  }
}
