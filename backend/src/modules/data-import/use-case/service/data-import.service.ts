import {
  ImportSkipReason,
  ImportTarget,
} from '@modules/base/data-import/domain/interface';
import { ImportRegistryService } from '@modules/base/data-import/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  DATA_IMPORT_MESSAGES as M,
  IMPORT_APPLY_CHUNK,
  IMPORT_MAX_KEPT_PROBLEMS,
  IMPORT_MAX_ROWS,
  IMPORT_PREVIEW_ROWS,
  IMPORT_UPLOAD_CHUNK,
} from '../../domain/constant';
import {
  ImportJob,
  ImportPendingRow,
  ImportRowProblem,
} from '../../domain/entity';
import { ImportJobStatus, ImportSource } from '../../domain/enum';
import {
  IMPORT_ROWS_REPOSITORY_TOKEN,
  IMPORT_STORE_PORT,
  ImportRowsRepositoryPort,
  ImportStorePort,
} from '../../domain/interface';
import { autoMap, readCell } from '../../domain/util';
import {
  AddImportRowsRequestDto,
  CreateImportRequestDto,
  ImportJobQueryRequestDto,
  ImportJobResponseDto,
  ImportPresetsResponseDto,
  ImportReportResponseDto,
} from '../dto';

/** The file's first data row is row 2: row 1 is the header. */
const FIRST_DATA_ROW = 2;
/** Skip reason when a module refused a row with an error. */
const FAILED_REASON = 'failed';

/**
 * Bringing data over from Didar, Payamgostar or Excel (01.13, 16.07): the
 * panel reads the file, sends its rows in parts, the server checks every
 * cell, shows a preview and problems, then imports in steps.
 */
@Injectable()
export class DataImportService {
  private readonly logger = new Logger(DataImportService.name);

  constructor(
    @Inject(IMPORT_STORE_PORT) private readonly store: ImportStorePort,
    @Inject(IMPORT_ROWS_REPOSITORY_TOKEN)
    private readonly rows: ImportRowsRepositoryPort,
    private readonly registry: ImportRegistryService,
    private readonly context: RequestContextService
  ) {}

  presets(): ImportPresetsResponseDto {
    return {
      sources: Object.values(ImportSource),
      targets: this.registry
        .allowed(this.context.getActor().packages)
        .map(target => ({
          key: target.key,
          fields: target.fields.map(field => ({ ...field })),
        })),
      maxRows: IMPORT_MAX_ROWS,
      uploadChunk: IMPORT_UPLOAD_CHUNK,
    };
  }

  async findPage(
    query: ImportJobQueryRequestDto
  ): Promise<Page<ImportJobResponseDto>> {
    const page = await this.jobs().findPage(
      {},
      { page: query.page, limit: query.limit }
    );
    return {
      ...page,
      items: page.items.map(job => ImportJobResponseDto.fromEntity(job)),
    };
  }

  async getOne(id: string): Promise<ImportJobResponseDto> {
    const job = await this.get(id);
    return this.withPreview(job);
  }

  async report(id: string): Promise<ImportReportResponseDto> {
    const job = await this.get(id);
    return {
      problems: job.problems,
      skipped: job.skipped,
      problemCount: job.problemCount,
    };
  }

  async create(input: CreateImportRequestDto): Promise<ImportJobResponseDto> {
    const target = this.target(input.target);
    const mapping = input.mapping ?? autoMap(input.header, target.fields);
    this.checkMapping(target, mapping, input.header.length);
    const job = await this.jobs().create({
      source: input.source,
      target: target.key,
      fileName: input.fileName.trim(),
      status: ImportJobStatus.UPLOADING,
      header: input.header,
      mapping,
      moneyUnit: input.moneyUnit,
      isDuplicateAllowed: input.isDuplicateAllowed ?? false,
      createdBy: this.context.getUserId(),
    });
    return ImportJobResponseDto.fromEntity(job);
  }

  /** Checks one part of the rows and keeps the good ones. */
  async addRows(
    id: string,
    input: AddImportRowsRequestDto
  ): Promise<ImportJobResponseDto> {
    const job = await this.get(id, ImportJobStatus.UPLOADING);
    if (job.totalRows + input.rows.length > IMPORT_MAX_ROWS) {
      throw AppException.badRequest(M.TOO_MANY_ROWS);
    }
    const target = this.target(job.target);
    const valid: ImportPendingRow[] = [];
    const problems: ImportRowProblem[] = [];
    input.rows.forEach((cells, index) => {
      if (
        !Array.isArray(cells) ||
        cells.length > job.header.length ||
        cells.some(cell => typeof cell !== 'string')
      ) {
        throw AppException.badRequest(M.ROW_WIDTH);
      }
      if (cells.every(cell => !cell.trim())) return;
      const row = job.totalRows + index + FIRST_DATA_ROW;
      const values: ImportPendingRow['values'] = {};
      let isValid = true;
      for (const field of target.fields) {
        const column = job.mapping[field.key];
        const raw =
          column === null || column === undefined ? undefined : cells[column];
        const result = readCell(field, raw, job.moneyUnit);
        if ('problem' in result) {
          problems.push({ row, field: field.key, problem: result.problem });
          isValid = false;
        } else if (result.value !== null) {
          values[field.key] = result.value;
        }
      }
      if (isValid) valid.push({ row, values });
    });
    if (valid.length) await this.rows.append(job.id, valid);
    job.totalRows += input.rows.length;
    job.validRows += valid.length;
    job.problemCount += problems.length;
    job.problems = [...job.problems, ...problems].slice(
      0,
      IMPORT_MAX_KEPT_PROBLEMS
    );
    return ImportJobResponseDto.fromEntity(await this.jobs().save(job));
  }

  /** All parts are in: show the preview and wait for the start. */
  async finishUpload(id: string): Promise<ImportJobResponseDto> {
    const job = await this.get(id, ImportJobStatus.UPLOADING);
    job.status = ImportJobStatus.CHECKED;
    return this.withPreview(await this.jobs().save(job));
  }

  /**
   * Imports the next rows. The panel calls it again until the job is done,
   * so no request runs long.
   */
  async applyNext(id: string): Promise<ImportJobResponseDto> {
    const job = await this.get(id);
    if (
      job.status !== ImportJobStatus.CHECKED &&
      job.status !== ImportJobStatus.RUNNING
    ) {
      throw AppException.badRequest(M.WRONG_STATUS);
    }
    if (!job.validRows) throw AppException.badRequest(M.NOTHING_VALID);
    const target = this.target(job.target);
    const batch = await this.rows.peek(job.id, IMPORT_APPLY_CHUNK);
    for (const pending of batch) {
      const reason = await this.importOne(target, pending, job);
      if (reason) {
        job.skippedCount += 1;
        if (job.skipped.length < IMPORT_MAX_KEPT_PROBLEMS) {
          job.skipped.push({ row: pending.row, reason });
        }
      } else {
        job.createdCount += 1;
      }
    }
    if (batch.length) await this.rows.drop(job.id, batch.length);
    const isDone = batch.length < IMPORT_APPLY_CHUNK;
    job.status = isDone ? ImportJobStatus.DONE : ImportJobStatus.RUNNING;
    if (isDone) job.finishedAt = new Date();
    return ImportJobResponseDto.fromEntity(await this.jobs().save(job));
  }

  /** Only jobs that imported nothing can go; imported records stay. */
  async remove(id: string): Promise<void> {
    const job = await this.get(id);
    if (job.status === ImportJobStatus.RUNNING) {
      throw AppException.badRequest(M.WRONG_STATUS);
    }
    await this.rows.clear(job.id);
    await this.jobs().softDelete(job.id);
  }

  private async importOne(
    target: ImportTarget,
    pending: ImportPendingRow,
    job: ImportJob
  ): Promise<string | null> {
    try {
      const reason: ImportSkipReason | null = await target.importRow(
        pending.values,
        { isDuplicateAllowed: job.isDuplicateAllowed }
      );
      return reason;
    } catch (error) {
      this.logger.warn(
        `import ${job.id} row ${pending.row}: ${(error as Error).message}`
      );
      return FAILED_REASON;
    }
  }

  private checkMapping(
    target: ImportTarget,
    mapping: Record<string, number | null>,
    columnCount: number
  ): void {
    const keys = new Set(target.fields.map(field => field.key));
    for (const [key, column] of Object.entries(mapping)) {
      if (!keys.has(key)) throw AppException.badRequest(M.MAPPING_INVALID);
      if (
        column !== null &&
        (!Number.isInteger(column) || column < 0 || column >= columnCount)
      ) {
        throw AppException.badRequest(M.MAPPING_INVALID);
      }
    }
    const isMissing = target.fields.some(
      field =>
        field.isRequired &&
        (mapping[field.key] === null || mapping[field.key] === undefined)
    );
    if (isMissing) throw AppException.badRequest(M.MAPPING_REQUIRED);
  }

  private async withPreview(job: ImportJob): Promise<ImportJobResponseDto> {
    const preview =
      job.status === ImportJobStatus.DONE
        ? []
        : await this.rows.peek(job.id, IMPORT_PREVIEW_ROWS);
    return ImportJobResponseDto.fromEntity(job, preview);
  }

  private target(key: string): ImportTarget {
    const target = this.registry.find(key, this.context.getActor().packages);
    if (!target) throw AppException.badRequest(M.TARGET_UNKNOWN);
    return target;
  }

  private async get(id: string, status?: ImportJobStatus): Promise<ImportJob> {
    const job = await this.jobs().findById(id);
    if (!job) throw AppException.notFound(M.NOT_FOUND);
    if (status && job.status !== status) {
      throw AppException.badRequest(M.WRONG_STATUS);
    }
    return job;
  }

  private jobs() {
    return this.store.of(ImportJob);
  }
}
