import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ENROLLMENT_PAGE_LIMIT,
  MARKETING_AUTOMATION_MESSAGES,
} from '../../domain/constant';
import { FollowUpSequence } from '../../domain/entity';
import { EnrollmentStatus, EnrollmentStopReason } from '../../domain/enum';
import {
  ENROLLMENT_REPOSITORY_TOKEN,
  EnrollmentRepositoryPort,
  SEQUENCE_REPOSITORY_TOKEN,
  SequenceRepositoryPort,
} from '../../domain/interface';
import { hoursFrom } from '../../domain/util';
import { EnrollmentResponseDto, EnrollResultResponseDto } from '../dto';

export interface EnrollTarget {
  contactId: string;
  ownerUserId?: string | null;
  relatedType?: string | null;
  relatedId?: string | null;
}

/** Contacts going through follow-up sequences (07.10, 08.09). */
@Injectable()
export class EnrollmentService {
  constructor(
    @Inject(ENROLLMENT_REPOSITORY_TOKEN)
    private readonly enrollments: EnrollmentRepositoryPort,
    @Inject(SEQUENCE_REPOSITORY_TOKEN)
    private readonly sequences: SequenceRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort
  ) {}

  async list(
    sequenceId: string,
    page: number
  ): Promise<Page<EnrollmentResponseDto>> {
    await this.getSequence(sequenceId);
    const rows = await this.enrollments.findPage(sequenceId, {
      page,
      limit: ENROLLMENT_PAGE_LIMIT,
    });
    const names = await this.contacts.findNames(
      rows.items.map(row => row.contactId)
    );
    return {
      ...rows,
      items: rows.items.map(row =>
        EnrollmentResponseDto.fromEntity(row, names.get(row.contactId) ?? null)
      ),
    };
  }

  /** Staff add contacts by hand; unknown ids and those already in are skipped. */
  async enroll(
    sequenceId: string,
    contactIds: string[]
  ): Promise<EnrollResultResponseDto> {
    const sequence = await this.getSequence(sequenceId);
    const unique = Array.from(new Set(contactIds));
    const names = await this.contacts.findNames(unique);
    const known = unique.filter(id => names.has(id));
    const added = await this.add(
      sequence,
      known.map(contactId => ({ contactId }))
    );
    return { added, skipped: unique.length - added };
  }

  /** A workflow action; false when the sequence is off or the contact is in it. */
  async enrollForSystem(
    sequenceId: string,
    target: EnrollTarget
  ): Promise<boolean> {
    const sequence = await this.sequences.findById(sequenceId);
    if (!sequence?.isActive) return false;
    return (await this.add(sequence, [target])) > 0;
  }

  async stop(sequenceId: string, enrollmentId: string): Promise<void> {
    const row = await this.enrollments.findById(enrollmentId);
    if (row?.sequenceId !== sequenceId) {
      throw AppException.notFound(
        MARKETING_AUTOMATION_MESSAGES.ENROLLMENT_NOT_FOUND
      );
    }
    if (row.status !== EnrollmentStatus.ACTIVE) return;
    row.status = EnrollmentStatus.STOPPED;
    row.stopReason = EnrollmentStopReason.MANUAL;
    row.nextRunAt = null;
    await this.enrollments.save(row);
  }

  /** The customer wrote or called in: stop sequences that wait for no reply. */
  async stopOnReply(contactId: string): Promise<number> {
    const sequences = await this.sequences.findAll();
    return this.enrollments.stopActive(
      {
        contactId,
        sequenceIds: sequences
          .filter(sequence => sequence.stopOnReply)
          .map(sequence => sequence.id),
      },
      EnrollmentStopReason.REPLIED
    );
  }

  private async add(
    sequence: FollowUpSequence,
    targets: EnrollTarget[]
  ): Promise<number> {
    const active = new Set(
      await this.enrollments.findActiveContactIds(
        sequence.id,
        targets.map(target => target.contactId)
      )
    );
    const firstRunAt = hoursFrom(
      new Date(),
      sequence.steps[0]?.delayHours ?? 0
    );
    return this.enrollments.createMany(
      targets
        .filter(target => !active.has(target.contactId))
        .map(target => ({
          sequenceId: sequence.id,
          contactId: target.contactId,
          ownerUserId: target.ownerUserId ?? null,
          relatedType: target.relatedType ?? null,
          relatedId: target.relatedId ?? null,
          stepIndex: 0,
          nextRunAt: firstRunAt,
          status: EnrollmentStatus.ACTIVE,
        }))
    );
  }

  private async getSequence(id: string): Promise<FollowUpSequence> {
    const sequence = await this.sequences.findById(id);
    if (!sequence) {
      throw AppException.notFound(
        MARKETING_AUTOMATION_MESSAGES.SEQUENCE_NOT_FOUND
      );
    }
    return sequence;
  }
}
