import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { LifecycleStage } from '@modules/contact/domain/enum';

import { Inject, Injectable } from '@nestjs/common';
import { isInt, isUUID } from 'class-validator';

import {
  MARKETING_AUTOMATION_MESSAGES,
  MAX_SEGMENT_DAYS,
  MAX_SEGMENTS,
  SEGMENT_PREVIEW_SIZE,
} from '../../domain/constant';
import { ContactSegment } from '../../domain/entity';
import { SegmentField } from '../../domain/enum';
import {
  MARKETING_QUERY_REPOSITORY_TOKEN,
  MarketingQueryRepositoryPort,
  SEGMENT_REPOSITORY_TOKEN,
  SegmentCondition,
  SegmentRepositoryPort,
} from '../../domain/interface';
import {
  SaveSegmentRequestDto,
  SegmentPreviewResponseDto,
  SegmentResponseDto,
} from '../dto';

const STAGES = new Set<string>(Object.values(LifecycleStage));

const isDays = (value: string): boolean => {
  const days = Number(value);
  return isInt(days) && days >= 1 && days <= MAX_SEGMENT_DAYS;
};

/** How each field's value is checked before it reaches SQL. */
const VALUE_CHECKS: Partial<Record<SegmentField, (value: string) => boolean>> =
  {
    [SegmentField.OWNER]: value => isUUID(value),
    [SegmentField.LIFECYCLE_STAGE]: value => STAGES.has(value),
    [SegmentField.NO_PURCHASE_DAYS]: isDays,
    [SegmentField.CREATED_WITHIN_DAYS]: isDays,
  };

/** Smart groups of contacts, kept up to date by their filters (08.07). */
@Injectable()
export class SegmentService {
  constructor(
    @Inject(SEGMENT_REPOSITORY_TOKEN)
    private readonly segments: SegmentRepositoryPort,
    @Inject(MARKETING_QUERY_REPOSITORY_TOKEN)
    private readonly queries: MarketingQueryRepositoryPort
  ) {}

  /** At most MAX_SEGMENTS groups, so one count per group stays cheap. */
  async list(): Promise<SegmentResponseDto[]> {
    const rows = await this.segments.findAll();
    const sizes = await Promise.all(
      rows.map(row => this.queries.countSegment(row.conditions))
    );
    return rows.map((row, index) =>
      SegmentResponseDto.fromEntity(row, sizes[index])
    );
  }

  async create(input: SaveSegmentRequestDto): Promise<SegmentResponseDto> {
    if ((await this.segments.count()) >= MAX_SEGMENTS) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.TOO_MANY_SEGMENTS
      );
    }
    const row = await this.segments.create(this.validated(input));
    return this.withSize(row);
  }

  async update(
    id: string,
    input: SaveSegmentRequestDto
  ): Promise<SegmentResponseDto> {
    const row = await this.getById(id);
    Object.assign(row, this.validated(input));
    return this.withSize(await this.segments.save(row));
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.segments.softDelete(id);
  }

  async preview(
    conditions: SegmentCondition[]
  ): Promise<SegmentPreviewResponseDto> {
    const checked = this.conditions(conditions);
    const [size, sample] = await Promise.all([
      this.queries.countSegment(checked),
      this.queries.previewSegment(checked, SEGMENT_PREVIEW_SIZE),
    ]);
    return { size, sample };
  }

  async getById(id: string): Promise<ContactSegment> {
    const row = await this.segments.findById(id);
    if (!row) {
      throw AppException.notFound(
        MARKETING_AUTOMATION_MESSAGES.SEGMENT_NOT_FOUND
      );
    }
    return row;
  }

  private async withSize(row: ContactSegment): Promise<SegmentResponseDto> {
    return SegmentResponseDto.fromEntity(
      row,
      await this.queries.countSegment(row.conditions)
    );
  }

  private validated(input: SaveSegmentRequestDto): Partial<ContactSegment> {
    return {
      name: input.name.trim(),
      conditions: this.conditions(input.conditions),
    };
  }

  private conditions(conditions: SegmentCondition[]): SegmentCondition[] {
    return conditions.map(condition => {
      const value = condition.value.trim();
      const check = VALUE_CHECKS[condition.field];
      if (!value || (check && !check(value))) {
        throw AppException.badRequest(
          MARKETING_AUTOMATION_MESSAGES.SEGMENT_VALUE_INVALID
        );
      }
      return { field: condition.field, value };
    });
  }
}
