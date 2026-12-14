import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

import { TRASH_TYPE_MAX_LENGTH } from '../../domain/constant';

export class TrashListQueryRequestDto extends PageQueryRequestDto {
  @ApiProperty({ example: 'contact', description: 'One of GET /trash/types.' })
  @IsString()
  @MaxLength(TRASH_TYPE_MAX_LENGTH)
  type!: string;
}

export class TrashTypeResponseDto {
  @ApiProperty() type!: string;
  @ApiProperty() count!: number;
}

export class TrashItemResponseDto {
  @ApiProperty() type!: string;
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) subtitle!: string | null;
  @ApiProperty() deletedAt!: string;
  @ApiProperty({ description: 'When the worker removes it for good.' })
  purgeAt!: string;
}
