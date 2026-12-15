import { EXAMPLE_APPOINTMENT_TITLE } from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  APPOINTMENT_LOCATION_MAX_LENGTH,
  APPOINTMENT_REMINDER_MAX_MINUTES,
  APPOINTMENT_TEXT_MAX_LENGTH,
  APPOINTMENT_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { Appointment } from '../../domain/entity';
import { AppointmentStatus } from '../../domain/enum';

export class SaveAppointmentRequestDto {
  @ApiProperty({ example: EXAMPLE_APPOINTMENT_TITLE })
  @IsString()
  @MaxLength(APPOINTMENT_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty({ example: '2026-12-20T06:30:00.000Z' })
  @IsDateString()
  startsAt!: string;

  @ApiProperty({ example: '2026-12-20T07:30:00.000Z' })
  @IsDateString()
  endsAt!: string;

  @ApiPropertyOptional({ description: 'Staff member; defaults to the caller.' })
  @IsOptional()
  @IsUUID()
  providerUserId?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  contactId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(APPOINTMENT_LOCATION_MAX_LENGTH)
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(APPOINTMENT_TEXT_MAX_LENGTH)
  note?: string;

  @ApiPropertyOptional({
    nullable: true,
    example: 1440,
    description:
      'Minutes before the start to text the contact (17.09); empty = no SMS.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(APPOINTMENT_REMINDER_MAX_MINUTES)
  reminderMinutes?: number | null;
}

export class ChangeAppointmentStatusRequestDto {
  @ApiProperty({ enum: AppointmentStatus })
  @IsEnum(AppointmentStatus)
  status!: AppointmentStatus;
}

export class AppointmentRangeQueryRequestDto {
  @ApiProperty({ example: '2026-12-14T00:00:00.000Z' })
  @IsDateString()
  from!: string;

  @ApiProperty({ example: '2026-12-21T00:00:00.000Z' })
  @IsDateString()
  to!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  providerUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional({ enum: AppointmentStatus })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;
}

export class AppointmentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() startsAt!: string;
  @ApiProperty() endsAt!: string;
  @ApiProperty({ enum: AppointmentStatus }) status!: AppointmentStatus;
  @ApiProperty() providerUserId!: string;
  @ApiProperty({ nullable: true }) providerName!: string | null;
  @ApiProperty({ nullable: true }) contactId!: string | null;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) location!: string | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ nullable: true }) reminderMinutes!: number | null;
  @ApiProperty({ nullable: true }) reminderSentAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    appointment: Appointment,
    names: { providerName: string | null; contactName: string | null }
  ): AppointmentResponseDto {
    return {
      id: appointment.id,
      title: appointment.title,
      startsAt: appointment.startsAt.toISOString(),
      endsAt: appointment.endsAt.toISOString(),
      status: appointment.status,
      providerUserId: appointment.providerUserId,
      providerName: names.providerName,
      contactId: appointment.contactId,
      contactName: names.contactName,
      location: appointment.location,
      note: appointment.note,
      reminderMinutes: appointment.reminderMinutes,
      reminderSentAt: appointment.reminderSentAt?.toISOString() ?? null,
      createdAt: appointment.createdAt.toISOString(),
    };
  }
}
