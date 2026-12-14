import { ApiProperty } from '@nestjs/swagger';

import {
  AttendanceStatus,
  DocumentItemKind,
  DocumentItemStatus,
  DocumentRequestStatus,
  GroupSessionStatus,
  ServiceJobStatus,
  ThreadAuthor,
} from '../../domain/enum';

export class ChecklistStepResponseDto {
  @ApiProperty() label!: string;
  @ApiProperty({ nullable: true }) hint!: string | null;
}

export class ChecklistResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: [ChecklistStepResponseDto] })
  steps!: ChecklistStepResponseDto[];
  @ApiProperty() isActive!: boolean;
}

export class JobStepResponseDto {
  @ApiProperty() index!: number;
  @ApiProperty() label!: string;
  @ApiProperty({ nullable: true }) hint!: string | null;
  @ApiProperty({ nullable: true }) assigneeUserId!: string | null;
  @ApiProperty({ nullable: true }) assigneeName!: string | null;
  @ApiProperty({ nullable: true }) doneAt!: string | null;
  @ApiProperty({ nullable: true }) doneByName!: string | null;
  @ApiProperty({ nullable: true }) result!: string | null;
}

export class JobResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ enum: ServiceJobStatus }) status!: ServiceJobStatus;
  @ApiProperty({ nullable: true }) dueAt!: Date | null;
  @ApiProperty() needsConfirmation!: boolean;
  @ApiProperty({ nullable: true }) doneAt!: Date | null;
  @ApiProperty({ nullable: true }) answeredAt!: Date | null;
  @ApiProperty({ nullable: true }) customerNote!: string | null;
  @ApiProperty() stepsDone!: number;
  @ApiProperty({ type: [JobStepResponseDto] }) steps!: JobStepResponseDto[];
  @ApiProperty() canEdit!: boolean;
  @ApiProperty() createdAt!: Date;
}

/** What the customer sees of a job: no staff ids. */
export class PortalJobResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ enum: ServiceJobStatus }) status!: ServiceJobStatus;
  @ApiProperty({ nullable: true }) doneAt!: Date | null;
  @ApiProperty({ nullable: true }) answeredAt!: Date | null;
  @ApiProperty({ nullable: true }) customerNote!: string | null;
  @ApiProperty() canAnswer!: boolean;
  @ApiProperty({ type: [String] }) steps!: string[];
  @ApiProperty() stepsDone!: number;
}

export class CreditResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() total!: number;
  @ApiProperty() used!: number;
  @ApiProperty({ nullable: true }) expiresAt!: Date | null;
}

export class AttendeeResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ enum: AttendanceStatus }) status!: AttendanceStatus;
  @ApiProperty({ nullable: true }) creditId!: string | null;
  @ApiProperty({ nullable: true }) creditTitle!: string | null;
  @ApiProperty({ nullable: true }) creditLeft!: number | null;
  @ApiProperty() isCreditUsed!: boolean;
}

export class SessionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() startsAt!: Date;
  @ApiProperty() endsAt!: Date;
  @ApiProperty() capacity!: number;
  @ApiProperty() booked!: number;
  @ApiProperty() present!: number;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ nullable: true }) place!: string | null;
  @ApiProperty({ enum: GroupSessionStatus }) status!: GroupSessionStatus;
}

export class SessionDetailResponseDto extends SessionResponseDto {
  @ApiProperty({ type: [AttendeeResponseDto] })
  attendees!: AttendeeResponseDto[];
}

export class DocumentItemResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty() label!: string;
  @ApiProperty({ enum: DocumentItemKind }) kind!: DocumentItemKind;
  @ApiProperty() isRequired!: boolean;
  @ApiProperty({ enum: DocumentItemStatus }) status!: DocumentItemStatus;
  @ApiProperty({ nullable: true }) textValue!: string | null;
  @ApiProperty({ nullable: true }) attachmentId!: string | null;
  @ApiProperty({ nullable: true }) fileName!: string | null;
  @ApiProperty({ nullable: true }) reviewNote!: string | null;
  @ApiProperty({ nullable: true }) sentAt!: string | null;
}

export class DocumentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ nullable: true }) dueAt!: Date | null;
  @ApiProperty({ enum: DocumentRequestStatus }) status!: DocumentRequestStatus;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ type: [DocumentItemResponseDto] })
  items!: DocumentItemResponseDto[];
  @ApiProperty() createdAt!: Date;
}

export class ThreadMessageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ThreadAuthor }) author!: ThreadAuthor;
  @ApiProperty({ nullable: true }) authorName!: string | null;
  @ApiProperty() body!: string;
  @ApiProperty() createdAt!: Date;
}

export class PortalDocumentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) dueAt!: Date | null;
  @ApiProperty({ enum: DocumentRequestStatus }) status!: DocumentRequestStatus;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ type: [DocumentItemResponseDto] })
  items!: DocumentItemResponseDto[];
}

export class PortalSessionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() startsAt!: Date;
  @ApiProperty() endsAt!: Date;
  @ApiProperty({ nullable: true }) place!: string | null;
  @ApiProperty({ enum: GroupSessionStatus }) status!: GroupSessionStatus;
  @ApiProperty({ enum: AttendanceStatus }) attendance!: AttendanceStatus;
}

/** Everything the customer has to see or do about services (25.17, 25.18, 25.29). */
export class PortalServicesResponseDto {
  @ApiProperty({ type: [PortalJobResponseDto] }) jobs!: PortalJobResponseDto[];
  @ApiProperty({ type: [PortalDocumentResponseDto] })
  documents!: PortalDocumentResponseDto[];
  @ApiProperty({ type: [PortalSessionResponseDto] })
  sessions!: PortalSessionResponseDto[];
  @ApiProperty({ type: [CreditResponseDto] }) credits!: CreditResponseDto[];
}
