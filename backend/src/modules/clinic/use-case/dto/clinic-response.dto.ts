import { ApiProperty } from '@nestjs/swagger';

import {
  ClinicBooking,
  ClinicConsent,
  ClinicMember,
  ClinicRecord,
  ClinicReferral,
  ClinicService,
  ClinicSettings,
  ClinicVisit,
  ClinicWaitlist,
  WalletEntry,
} from '../../domain/entity';
import {
  BookingStatus,
  ClinicRole,
  ConsentLevel,
  DepositStatus,
  ReferralStatus,
  VisitSource,
  VisitStatus,
  WaitlistStatus,
  WalletEntryKind,
} from '../../domain/enum';
import { FormData, FormField } from '../../domain/interface';

export type NameOf = (id: string | null) => string | null;

export class ClinicSettingsResponseDto {
  @ApiProperty() hasWaitingStep!: boolean;
  @ApiProperty() hasCheckoutStep!: boolean;
  @ApiProperty() cancelHours!: number;
  @ApiProperty() lateCancelFee!: number;
  @ApiProperty() maxReschedules!: number;
  @ApiProperty() offerCount!: number;
  @ApiProperty() isConfidentialDefault!: boolean;
  @ApiProperty() isEconomy!: boolean;

  static fromEntity(row: ClinicSettings): ClinicSettingsResponseDto {
    return {
      hasWaitingStep: row.hasWaitingStep,
      hasCheckoutStep: row.hasCheckoutStep,
      cancelHours: row.cancelHours,
      lateCancelFee: row.lateCancelFee,
      maxReschedules: row.maxReschedules,
      offerCount: row.offerCount,
      isConfidentialDefault: row.isConfidentialDefault,
      isEconomy: row.isEconomy,
    };
  }
}

export class ClinicMemberResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty({ enum: ClinicRole }) role!: ClinicRole;
  @ApiProperty({ nullable: true }) department!: string | null;
  @ApiProperty() canSeeClinical!: boolean;

  static fromEntity(
    row: ClinicMember,
    userName: NameOf
  ): ClinicMemberResponseDto {
    return {
      userId: row.userId,
      userName: userName(row.userId),
      role: row.role,
      department: row.department,
      canSeeClinical: row.canSeeClinical,
    };
  }
}

export class ClinicServiceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) department!: string | null;
  @ApiProperty() durationMinutes!: number;
  @ApiProperty() price!: number;
  @ApiProperty() depositAmount!: number;
  @ApiProperty({ nullable: true }) followUpDays!: number | null;
  @ApiProperty() formFields!: FormField[];
  @ApiProperty({ nullable: true }) consentText!: string | null;
  @ApiProperty() consentVersion!: number;
  @ApiProperty() isActive!: boolean;

  static fromEntity(row: ClinicService): ClinicServiceResponseDto {
    return {
      id: row.id,
      name: row.name,
      department: row.department,
      durationMinutes: row.durationMinutes,
      price: row.price,
      depositAmount: row.depositAmount,
      followUpDays: row.followUpDays,
      formFields: row.formFields,
      consentText: row.consentText,
      consentVersion: row.consentVersion,
      isActive: row.isActive,
    };
  }
}

export interface VisitNames {
  contactName: NameOf;
  userName: NameOf;
  serviceName: NameOf;
}

/** Reception view of a visit: never any clinical detail (28.08). */
export class VisitResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() doctorUserId!: string;
  @ApiProperty({ nullable: true }) doctorName!: string | null;
  @ApiProperty() serviceId!: string;
  @ApiProperty({ nullable: true }) serviceName!: string | null;
  @ApiProperty({ enum: VisitSource }) source!: VisitSource;
  @ApiProperty({ enum: VisitStatus }) status!: VisitStatus;
  @ApiProperty() visitDay!: string;
  @ApiProperty() checkedInAt!: Date;
  @ApiProperty({ nullable: true }) startedAt!: Date | null;
  @ApiProperty({ nullable: true }) endedAt!: Date | null;
  @ApiProperty({ nullable: true }) frontNote!: string | null;
  @ApiProperty({ description: 'Rials left to pay.' }) amountDue!: number;
  @ApiProperty() needsNextBooking!: boolean;
  @ApiProperty({ nullable: true }) nextInDays!: number | null;
  @ApiProperty({ nullable: true }) invoiceId!: string | null;
  @ApiProperty({ nullable: true }) nextBookingId!: string | null;
  @ApiProperty({ nullable: true }) bookingId!: string | null;
  @ApiProperty({ nullable: true }) referralId!: string | null;

  static fromEntity(row: ClinicVisit, names: VisitNames): VisitResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      contactName: names.contactName(row.contactId),
      doctorUserId: row.doctorUserId,
      doctorName: names.userName(row.doctorUserId),
      serviceId: row.serviceId,
      serviceName: names.serviceName(row.serviceId),
      source: row.source,
      status: row.status,
      visitDay: row.visitDay,
      checkedInAt: row.checkedInAt,
      startedAt: row.startedAt,
      endedAt: row.endedAt,
      frontNote: row.frontNote,
      amountDue: row.amountDue,
      needsNextBooking: row.needsNextBooking,
      nextInDays: row.nextInDays,
      invoiceId: row.invoiceId,
      nextBookingId: row.nextBookingId,
      bookingId: row.bookingId,
      referralId: row.referralId,
    };
  }
}

export class ClinicRecordResponseDto {
  @ApiProperty() visitId!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty() doctorUserId!: string;
  @ApiProperty({ nullable: true }) doctorName!: string | null;
  @ApiProperty({ nullable: true }) findings!: string | null;
  @ApiProperty({ nullable: true }) actions!: string | null;
  @ApiProperty({ nullable: true }) followUp!: string | null;
  @ApiProperty() formData!: FormData;
  @ApiProperty() isConfidential!: boolean;
  @ApiProperty() updatedAt!: Date;

  static fromEntity(
    row: ClinicRecord,
    userName: NameOf
  ): ClinicRecordResponseDto {
    return {
      visitId: row.visitId,
      contactId: row.contactId,
      doctorUserId: row.doctorUserId,
      doctorName: userName(row.doctorUserId),
      findings: row.findings,
      actions: row.actions,
      followUp: row.followUp,
      formData: row.formData,
      isConfidential: row.isConfidential,
      updatedAt: row.updatedAt,
    };
  }
}

export class ConsentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ nullable: true }) serviceId!: string | null;
  @ApiProperty({ nullable: true }) visitId!: string | null;
  @ApiProperty() title!: string;
  @ApiProperty() body!: string;
  @ApiProperty() version!: number;
  @ApiProperty() signedByName!: string;
  @ApiProperty() signedAt!: Date;
  @ApiProperty({ nullable: true }) recordedByName!: string | null;
  @ApiProperty({ enum: ConsentLevel }) accessLevel!: ConsentLevel;

  static fromEntity(row: ClinicConsent, userName: NameOf): ConsentResponseDto {
    return {
      id: row.id,
      serviceId: row.serviceId,
      visitId: row.visitId,
      title: row.title,
      body: row.body,
      version: row.version,
      signedByName: row.signedByName,
      signedAt: row.signedAt,
      recordedByName: userName(row.recordedByUserId),
      accessLevel: row.accessLevel,
    };
  }
}

export class ReferralResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() fromVisitId!: string;
  @ApiProperty({ nullable: true }) fromName!: string | null;
  @ApiProperty({ nullable: true }) toUserId!: string | null;
  @ApiProperty({ nullable: true }) toName!: string | null;
  @ApiProperty({ nullable: true }) toDepartment!: string | null;
  @ApiProperty({ nullable: true }) serviceId!: string | null;
  @ApiProperty() reason!: string;
  @ApiProperty({ enum: ReferralStatus }) status!: ReferralStatus;
  @ApiProperty({ nullable: true }) visitId!: string | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    row: ClinicReferral,
    names: Pick<VisitNames, 'contactName' | 'userName'>
  ): ReferralResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      contactName: names.contactName(row.contactId),
      fromVisitId: row.fromVisitId,
      fromName: names.userName(row.fromUserId),
      toUserId: row.toUserId,
      toName: names.userName(row.toUserId),
      toDepartment: row.toDepartment,
      serviceId: row.serviceId,
      reason: row.reason,
      status: row.status,
      visitId: row.visitId,
      createdAt: row.createdAt,
    };
  }
}

export class BookingResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() appointmentId!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() doctorUserId!: string;
  @ApiProperty({ nullable: true }) doctorName!: string | null;
  @ApiProperty() serviceId!: string;
  @ApiProperty({ nullable: true }) serviceName!: string | null;
  @ApiProperty() startsAt!: Date;
  @ApiProperty() endsAt!: Date;
  @ApiProperty({ enum: BookingStatus }) status!: BookingStatus;
  @ApiProperty() depositAmount!: number;
  @ApiProperty({ enum: DepositStatus }) depositStatus!: DepositStatus;
  @ApiProperty() rescheduleCount!: number;

  static fromEntity(row: ClinicBooking, names: VisitNames): BookingResponseDto {
    return {
      id: row.id,
      appointmentId: row.appointmentId,
      contactId: row.contactId,
      contactName: names.contactName(row.contactId),
      doctorUserId: row.doctorUserId,
      doctorName: names.userName(row.doctorUserId),
      serviceId: row.serviceId,
      serviceName: names.serviceName(row.serviceId),
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      status: row.status,
      depositAmount: row.depositAmount,
      depositStatus: row.depositStatus,
      rescheduleCount: row.rescheduleCount,
    };
  }
}

export class CancelResultResponseDto extends BookingResponseDto {
  @ApiProperty() isLate!: boolean;
  @ApiProperty({ description: 'Rials taken from the wallet as a late fee.' })
  fee!: number;
  @ApiProperty({ description: 'Rials put back in the wallet.' })
  refund!: number;
  @ApiProperty({ description: 'Waiting list entries told about the slot.' })
  offered!: number;
}

export class WaitlistResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) doctorUserId!: string | null;
  @ApiProperty({ nullable: true }) doctorName!: string | null;
  @ApiProperty({ nullable: true }) serviceId!: string | null;
  @ApiProperty({ nullable: true }) serviceName!: string | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ enum: WaitlistStatus }) status!: WaitlistStatus;
  @ApiProperty({ nullable: true }) offeredStartsAt!: Date | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    row: ClinicWaitlist,
    names: VisitNames
  ): WaitlistResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      contactName: names.contactName(row.contactId),
      doctorUserId: row.doctorUserId,
      doctorName: names.userName(row.doctorUserId),
      serviceId: row.serviceId,
      serviceName: names.serviceName(row.serviceId),
      note: row.note,
      status: row.status,
      offeredStartsAt: row.offeredStartsAt,
      createdAt: row.createdAt,
    };
  }
}

export class WalletEntryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: WalletEntryKind }) kind!: WalletEntryKind;
  @ApiProperty({ description: 'Signed Rials.' }) amount!: number;
  @ApiProperty({ nullable: true }) relatedType!: string | null;
  @ApiProperty({ nullable: true }) relatedId!: string | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    row: WalletEntry,
    userName: NameOf
  ): WalletEntryResponseDto {
    return {
      id: row.id,
      kind: row.kind,
      amount: row.amount,
      relatedType: row.relatedType,
      relatedId: row.relatedId,
      note: row.note,
      userName: userName(row.userId),
      createdAt: row.createdAt,
    };
  }
}

export class WalletResponseDto {
  @ApiProperty() contactId!: string;
  @ApiProperty({ description: 'Rials.' }) balance!: number;
  @ApiProperty({ type: [WalletEntryResponseDto] })
  entries!: WalletEntryResponseDto[];
}

export class AccessLogResponseDto {
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty() target!: string;
  @ApiProperty({ nullable: true }) targetId!: string | null;
  @ApiProperty() at!: Date;
}

/** Everything about one patient the caller may see (28.03). */
export class PatientFileResponseDto {
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() canSeeClinical!: boolean;
  @ApiProperty({ type: [VisitResponseDto] }) visits!: VisitResponseDto[];
  @ApiProperty({
    type: [ClinicRecordResponseDto],
    description: 'Empty without clinical access.',
  })
  records!: ClinicRecordResponseDto[];
  @ApiProperty({ type: [ConsentResponseDto] }) consents!: ConsentResponseDto[];
  @ApiProperty({ type: [ReferralResponseDto] })
  referrals!: ReferralResponseDto[];
  @ApiProperty({ type: [BookingResponseDto] }) bookings!: BookingResponseDto[];
  @ApiProperty({ description: 'Wallet balance, Rials.' })
  walletBalance!: number;
}
