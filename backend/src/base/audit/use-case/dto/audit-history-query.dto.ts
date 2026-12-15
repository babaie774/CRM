import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength } from 'class-validator';

const ENTITY_TYPE_MAX_LENGTH = 40;

export class AuditHistoryQueryRequestDto extends PageQueryRequestDto {
  @ApiProperty({ example: 'contact' })
  @IsString()
  @MaxLength(ENTITY_TYPE_MAX_LENGTH)
  entityType!: string;

  @ApiProperty()
  @IsUUID()
  entityId!: string;
}
