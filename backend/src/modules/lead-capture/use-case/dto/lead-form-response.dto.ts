import { ApiProperty } from '@nestjs/swagger';

import { LeadForm } from '../../domain/entity';
import { FormFieldMode } from '../../domain/enum';
import { LeadFormStats } from '../../domain/interface';

class LeadFormFieldsResponseDto {
  @ApiProperty({ enum: FormFieldMode }) email!: FormFieldMode;
  @ApiProperty({ enum: FormFieldMode }) city!: FormFieldMode;
  @ApiProperty({ enum: FormFieldMode }) need!: FormFieldMode;
}

export class PublicLeadFormResponseDto {
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty({ type: LeadFormFieldsResponseDto })
  fields!: LeadFormFieldsResponseDto;
  @ApiProperty() isMultiStep!: boolean;
  @ApiProperty({
    nullable: true,
    description: 'Length of a bookable meeting, when the form offers one.',
  })
  bookingMinutes!: number | null;

  static fromEntity(form: LeadForm): PublicLeadFormResponseDto {
    return {
      title: form.title,
      description: form.description,
      fields: form.fields,
      isMultiStep: form.isMultiStep,
      bookingMinutes: form.booking?.minutes ?? null,
    };
  }
}

export class LeadFormBookingResponseDto {
  @ApiProperty({ type: [String] }) userIds!: string[];
  @ApiProperty() title!: string;
  @ApiProperty() minutes!: number;
  @ApiProperty() daysAhead!: number;
  @ApiProperty() dayStart!: string;
  @ApiProperty() dayEnd!: string;
  @ApiProperty({ type: [Number] }) weekdays!: number[];
}

export class LeadFormResponseDto extends PublicLeadFormResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ description: 'Public link part: /f/{token}.' }) token!: string;
  @ApiProperty({ nullable: true }) campaignId!: string | null;
  @ApiProperty() source!: string;
  @ApiProperty({ nullable: true }) successMessage!: string | null;
  @ApiProperty() isActive!: boolean;
  @ApiProperty({ description: 'Leads it sent in the last 30 days.' })
  accepted!: number;
  @ApiProperty({ description: 'Bot posts it refused in the last 30 days.' })
  rejected!: number;
  @ApiProperty({ type: LeadFormBookingResponseDto, nullable: true })
  booking!: LeadFormBookingResponseDto | null;
  @ApiProperty() createdAt!: string;

  static fromForm(form: LeadForm, stats?: LeadFormStats): LeadFormResponseDto {
    return {
      ...PublicLeadFormResponseDto.fromEntity(form),
      id: form.id,
      name: form.name,
      token: form.token,
      campaignId: form.campaignId,
      source: form.source,
      successMessage: form.successMessage,
      isActive: form.isActive,
      accepted: stats?.accepted ?? 0,
      rejected: stats?.rejected ?? 0,
      booking: form.booking,
      createdAt: form.createdAt.toISOString(),
    };
  }
}

export class SubmitLeadFormResponseDto {
  @ApiProperty({ description: 'Thank-you text to show.' }) message!: string;
}

export class LeadFormDraftResponseDto {
  @ApiProperty({ description: 'Secret for the next steps of this visit.' })
  draftToken!: string;
  @ApiProperty() message!: string;
}

export class LeadFormSlotResponseDto {
  @ApiProperty() startsAt!: string;
  @ApiProperty() endsAt!: string;
}

export class LeadFormBookedResponseDto {
  @ApiProperty() message!: string;
  @ApiProperty() startsAt!: string;
  @ApiProperty() endsAt!: string;
}
