import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  BOOKING_LINK_MAX_DAYS,
  BOOKING_LINK_MAX_DOCTORS,
  BOOKING_LINK_NAME_MAX_LENGTH,
  BOOKING_LINK_REF_MAX_LENGTH,
  BOOKING_LINK_SECRET_MAX_LENGTH,
  BOOKING_LINK_TIME_PATTERN,
  WEEKDAY_MAX,
} from '../../domain/constant';
import { BookingLink, BookingLinkEvent } from '../../domain/entity';
import { BookingLinkEventStatus, BookingLinkKind } from '../../domain/enum';

const WEEK_DAYS = 7;

export class BookingLinkDoctorRequestDto {
  @ApiProperty({ description: "The doctor's id on the booking site." })
  @IsString()
  @MinLength(1)
  @MaxLength(BOOKING_LINK_REF_MAX_LENGTH)
  ref!: string;

  @ApiProperty() @IsUUID() userId!: string;
}

export class BookingLinkHoursRequestDto {
  @ApiProperty({ type: [Number], description: '0 is Sunday, 6 is Saturday.' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(WEEK_DAYS)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(WEEKDAY_MAX, { each: true })
  weekdays!: number[];

  @ApiProperty({ example: '09:00' })
  @Matches(BOOKING_LINK_TIME_PATTERN)
  dayStart!: string;

  @ApiProperty({ example: '17:00' })
  @Matches(BOOKING_LINK_TIME_PATTERN)
  dayEnd!: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(BOOKING_LINK_MAX_DAYS)
  daysAhead!: number;
}

export class SaveBookingLinkRequestDto {
  @ApiProperty({ example: 'Paziresh24' })
  @IsString()
  @MinLength(1)
  @MaxLength(BOOKING_LINK_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: BookingLinkKind })
  @IsEnum(BookingLinkKind)
  kind!: BookingLinkKind;

  @ApiProperty() @IsBoolean() isActive!: boolean;

  @ApiProperty({
    description: 'The clinic service bookings from here are for.',
  })
  @IsUUID()
  serviceId!: string;

  @ApiProperty({ type: [BookingLinkDoctorRequestDto] })
  @ArrayMinSize(1)
  @ArrayMaxSize(BOOKING_LINK_MAX_DOCTORS)
  @ValidateNested({ each: true })
  @Type(() => BookingLinkDoctorRequestDto)
  doctors!: BookingLinkDoctorRequestDto[];

  @ApiProperty({ type: BookingLinkHoursRequestDto })
  @ValidateNested()
  @Type(() => BookingLinkHoursRequestDto)
  hours!: BookingLinkHoursRequestDto;

  @ApiPropertyOptional({
    description:
      'Sent by the site in x-webhook-secret, 16 characters or more. Write-only; leave out to keep it.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(BOOKING_LINK_SECRET_MAX_LENGTH)
  sharedSecret?: string;
}

export class BookingLinkEventQueryRequestDto extends PageQueryRequestDto {}

export class BookingLinkResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: BookingLinkKind }) kind!: BookingLinkKind;
  @ApiProperty({
    description: 'Path of the bookings webhook, after the site origin.',
  })
  bookingsPath!: string;
  @ApiProperty({ description: 'Path the site reads free times from.' })
  slotsPath!: string;
  @ApiProperty() isActive!: boolean;
  @ApiProperty() serviceId!: string;
  @ApiProperty({ type: [BookingLinkDoctorRequestDto] })
  doctors!: BookingLinkDoctorRequestDto[];
  @ApiProperty({ type: BookingLinkHoursRequestDto })
  hours!: BookingLinkHoursRequestDto;
  @ApiProperty() bookingCount!: number;
  @ApiProperty({ nullable: true, type: Date }) lastReceivedAt!: Date | null;
  @ApiProperty({ nullable: true, type: Date }) lastPulledAt!: Date | null;
  @ApiProperty({ nullable: true, type: String }) lastError!: string | null;
  @ApiProperty() hasSharedSecret!: boolean;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    link: BookingLink,
    hasSecret: boolean
  ): BookingLinkResponseDto {
    const base = `/api/public/clinic-booking-links/${link.token}`;
    return {
      id: link.id,
      name: link.name,
      kind: link.kind,
      bookingsPath: `${base}/bookings`,
      slotsPath: `${base}/slots`,
      isActive: link.isActive,
      serviceId: link.serviceId,
      doctors: link.doctors,
      hours: link.hours,
      bookingCount: link.bookingCount,
      lastReceivedAt: link.lastReceivedAt,
      lastPulledAt: link.lastPulledAt,
      lastError: link.lastError,
      hasSharedSecret: hasSecret,
      createdAt: link.createdAt,
    };
  }
}

export class BookingLinkEventResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() externalId!: string;
  @ApiProperty({ enum: BookingLinkEventStatus })
  status!: BookingLinkEventStatus;
  @ApiProperty({ nullable: true, type: String }) bookingId!: string | null;
  @ApiProperty({ nullable: true, type: String }) contactName!: string | null;
  @ApiProperty({ nullable: true, type: Date }) startsAt!: Date | null;
  @ApiProperty({ nullable: true, type: String }) error!: string | null;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;

  static fromEntity(event: BookingLinkEvent): BookingLinkEventResponseDto {
    return {
      id: event.id,
      externalId: event.externalId,
      status: event.status,
      bookingId: event.bookingId,
      contactName: event.contactName,
      startsAt: event.startsAt,
      error: event.error,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
    };
  }
}

export class BookingIntakeResponseDto {
  @ApiProperty() received!: number;
  @ApiProperty() booked!: number;
  @ApiProperty() cancelled!: number;
  @ApiProperty() duplicates!: number;
  @ApiProperty() failed!: number;
}

export class SlotsQueryRequestDto {
  @ApiPropertyOptional({
    description: "One doctor's id on the site; all when left out.",
  })
  @IsOptional()
  @IsString()
  @MaxLength(BOOKING_LINK_REF_MAX_LENGTH)
  doctorRef?: string;
}

export class FreeSlotResponseDto {
  @ApiProperty() doctorRef!: string;
  @ApiProperty() startsAt!: string;
  @ApiProperty() endsAt!: string;
}
