import { ApiProperty } from '@nestjs/swagger';

import { Contact, ContactRelation } from '../../domain/entity';
import {
  ContactRole,
  ContactType,
  LifecycleStage,
  MessengerApp,
} from '../../domain/enum';

export class ContactMessengerResponseDto {
  @ApiProperty({ enum: MessengerApp }) app!: MessengerApp;
  @ApiProperty() handle!: string;
}

export class ContactResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ContactType }) type!: ContactType;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) organizationId!: string | null;
  @ApiProperty({ nullable: true }) organizationName!: string | null;
  @ApiProperty({ nullable: true }) jobTitle!: string | null;
  @ApiProperty({ type: [String] }) phones!: string[];
  @ApiProperty({ type: [String] }) emails!: string[];
  @ApiProperty({ nullable: true }) city!: string | null;
  @ApiProperty({ nullable: true }) address!: string | null;
  @ApiProperty({ nullable: true }) nationalId!: string | null;
  @ApiProperty({ nullable: true }) birthDate!: string | null;
  @ApiProperty({ nullable: true }) source!: string | null;
  @ApiProperty({ enum: LifecycleStage }) lifecycleStage!: LifecycleStage;
  @ApiProperty({ type: [String] }) tags!: string[];
  @ApiProperty({ enum: ContactRole, isArray: true }) roles!: ContactRole[];
  @ApiProperty({ type: [ContactMessengerResponseDto] })
  messengers!: ContactMessengerResponseDto[];
  @ApiProperty({ nullable: true }) ownerUserId!: string | null;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty() hasMarketingConsent!: boolean;
  @ApiProperty() isDoNotContact!: boolean;
  @ApiProperty({ nullable: true }) lastActivityAt!: string | null;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
  @ApiProperty({ nullable: true }) deletedAt!: string | null;

  static fromEntity(
    contact: Contact,
    names: { ownerName?: string | null; organizationName?: string | null } = {}
  ): ContactResponseDto {
    return {
      id: contact.id,
      type: contact.type,
      name: contact.name,
      organizationId: contact.organizationId,
      organizationName: names.organizationName ?? null,
      jobTitle: contact.jobTitle,
      phones: contact.phones,
      emails: contact.emails,
      city: contact.city,
      address: contact.address,
      nationalId: contact.nationalId,
      birthDate: contact.birthDate,
      source: contact.source,
      lifecycleStage: contact.lifecycleStage,
      tags: contact.tags,
      roles: contact.roles,
      messengers: contact.messengers,
      ownerUserId: contact.ownerUserId,
      ownerName: names.ownerName ?? null,
      description: contact.description,
      hasMarketingConsent: contact.hasMarketingConsent,
      isDoNotContact: contact.isDoNotContact,
      lastActivityAt: contact.lastActivityAt?.toISOString() ?? null,
      createdAt: contact.createdAt.toISOString(),
      updatedAt: contact.updatedAt.toISOString(),
      deletedAt: contact.deletedAt?.toISOString() ?? null,
    };
  }
}

export class ContactImportResultResponseDto {
  @ApiProperty() createdCount!: number;
  @ApiProperty() skippedCount!: number;
  @ApiProperty({
    type: [Number],
    description: 'Row numbers (from 1) skipped as duplicates.',
  })
  skippedRows!: number[];
}

export class ContactBulkResultResponseDto {
  @ApiProperty() affectedCount!: number;
}

export class ContactRelationResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty() relatedContactId!: string;
  @ApiProperty() relatedContactName!: string;
  @ApiProperty() relationType!: string;

  static fromEntity(
    relation: ContactRelation,
    viewedContactId: string,
    names: Map<string, string>
  ): ContactRelationResponseDto {
    const otherId =
      relation.contactId === viewedContactId
        ? relation.relatedContactId
        : relation.contactId;
    return {
      id: relation.id,
      contactId: viewedContactId,
      relatedContactId: otherId,
      relatedContactName: names.get(otherId) ?? '',
      relationType: relation.relationType,
    };
  }
}
