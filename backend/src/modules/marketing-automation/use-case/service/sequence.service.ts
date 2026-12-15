import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  MARKETING_AUTOMATION_MESSAGES,
  MAX_SEQUENCES,
} from '../../domain/constant';
import { FollowUpSequence } from '../../domain/entity';
import {
  EnrollmentStatus,
  EnrollmentStopReason,
  RuleActionType,
} from '../../domain/enum';
import {
  ENROLLMENT_REPOSITORY_TOKEN,
  EnrollmentCounts,
  EnrollmentRepositoryPort,
  SEQUENCE_REPOSITORY_TOKEN,
  SequenceRepositoryPort,
  SequenceStep,
} from '../../domain/interface';
import { SaveSequenceRequestDto, SequenceResponseDto } from '../dto';

import { WorkflowValidationService } from './workflow-validation.service';

const STEP_TYPES = new Set([
  RuleActionType.SEND_SMS,
  RuleActionType.CREATE_TASK,
]);

/** Follow-up sequences: timed SMS and task steps (07.10, 08.09). */
@Injectable()
export class SequenceService {
  constructor(
    @Inject(SEQUENCE_REPOSITORY_TOKEN)
    private readonly sequences: SequenceRepositoryPort,
    @Inject(ENROLLMENT_REPOSITORY_TOKEN)
    private readonly enrollments: EnrollmentRepositoryPort,
    private readonly validation: WorkflowValidationService
  ) {}

  async list(): Promise<SequenceResponseDto[]> {
    const [rows, counts] = await Promise.all([
      this.sequences.findAll(),
      this.enrollments.countBySequence(),
    ]);
    return rows.map(row => toResponse(row, counts));
  }

  async create(input: SaveSequenceRequestDto): Promise<SequenceResponseDto> {
    if ((await this.sequences.count()) >= MAX_SEQUENCES) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.TOO_MANY_SEQUENCES
      );
    }
    const row = await this.sequences.create(await this.validated(input));
    return toResponse(row, []);
  }

  async update(
    id: string,
    input: SaveSequenceRequestDto
  ): Promise<SequenceResponseDto> {
    const sequence = await this.getById(id);
    Object.assign(sequence, await this.validated(input));
    const saved = await this.sequences.save(sequence);
    if (!saved.isActive) {
      await this.enrollments.stopActive(
        { sequenceId: id },
        EnrollmentStopReason.SEQUENCE_OFF
      );
    }
    return toResponse(saved, await this.enrollments.countBySequence());
  }

  /** Active contacts stop; the history of who went through it stays. */
  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.enrollments.stopActive(
      { sequenceId: id },
      EnrollmentStopReason.SEQUENCE_OFF
    );
    await this.sequences.softDelete(id);
  }

  async getById(id: string): Promise<FollowUpSequence> {
    const sequence = await this.sequences.findById(id);
    if (!sequence) {
      throw AppException.notFound(
        MARKETING_AUTOMATION_MESSAGES.SEQUENCE_NOT_FOUND
      );
    }
    return sequence;
  }

  private async validated(
    input: SaveSequenceRequestDto
  ): Promise<Partial<FollowUpSequence>> {
    if (input.steps.some(step => !STEP_TYPES.has(step.type))) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.SEQUENCE_STEP_INVALID
      );
    }
    const actions = await this.validation.actions(input.steps, null);
    const steps: SequenceStep[] = actions.map((action, index) => ({
      ...action,
      delayHours: input.steps[index].delayHours,
    }));
    return {
      name: input.name.trim(),
      steps,
      stopOnReply: input.stopOnReply ?? true,
      isActive: input.isActive ?? true,
    };
  }
}

const toResponse = (
  row: FollowUpSequence,
  counts: EnrollmentCounts[]
): SequenceResponseDto => {
  const of = (status: EnrollmentStatus) =>
    counts.find(count => count.sequenceId === row.id && count.status === status)
      ?.count ?? 0;
  return SequenceResponseDto.fromEntity(row, {
    active: of(EnrollmentStatus.ACTIVE),
    completed: of(EnrollmentStatus.COMPLETED),
    stopped: of(EnrollmentStatus.STOPPED),
  });
};
