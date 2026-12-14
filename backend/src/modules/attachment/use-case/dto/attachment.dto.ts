import { Readable } from 'node:stream';

import { RECORD_TYPES } from '@modules/base/core/domain/util';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsUUID } from 'class-validator';

import { Attachment } from '../../domain/entity';
import { AttachmentVisibility } from '../../domain/enum';

export class AttachmentRecordQueryRequestDto {
  @ApiProperty({ enum: RECORD_TYPES, example: 'contact' })
  @IsIn(RECORD_TYPES)
  relatedType!: string;

  @ApiProperty()
  @IsUUID()
  relatedId!: string;
}

export class UploadAttachmentQueryRequestDto extends AttachmentRecordQueryRequestDto {
  @ApiPropertyOptional({
    enum: AttachmentVisibility,
    default: AttachmentVisibility.TEAM,
  })
  @IsOptional()
  @IsEnum(AttachmentVisibility)
  visibility?: AttachmentVisibility;
}

export interface UploadedFileInput {
  fileName: string;
  mimeType: string;
  content: Buffer;
}

export class AttachmentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() relatedType!: string;
  @ApiProperty() relatedId!: string;
  @ApiProperty() fileName!: string;
  @ApiProperty() mimeType!: string;
  @ApiProperty() sizeBytes!: number;
  @ApiProperty({ enum: AttachmentVisibility })
  visibility!: AttachmentVisibility;
  @ApiProperty() uploadedByUserId!: string;
  @ApiProperty({ nullable: true }) uploadedByName!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    attachment: Attachment,
    uploadedByName: string | null
  ): AttachmentResponseDto {
    return {
      id: attachment.id,
      relatedType: attachment.relatedType,
      relatedId: attachment.relatedId,
      fileName: attachment.fileName,
      mimeType: attachment.mimeType,
      sizeBytes: attachment.sizeBytes,
      visibility: attachment.visibility,
      uploadedByUserId: attachment.uploadedByUserId,
      uploadedByName,
      createdAt: attachment.createdAt.toISOString(),
    };
  }
}

export interface AttachmentDownload {
  fileName: string;
  mimeType: string;
  stream: Readable;
}
