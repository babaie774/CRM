import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  MARKETING_AUTOMATION_MESSAGES,
  MAX_RULES,
} from '../../domain/constant';
import { MarketingWorkflow } from '../../domain/entity';
import { RuleEvent } from '../../domain/enum';
import {
  MARKETING_QUERY_REPOSITORY_TOKEN,
  MarketingQueryRepositoryPort,
  WORKFLOW_REPOSITORY_TOKEN,
  WorkflowRepositoryPort,
} from '../../domain/interface';
import { testConditions } from '../../domain/util';
import {
  SaveWorkflowRequestDto,
  WorkflowResponseDto,
  WorkflowTestResponseDto,
} from '../dto';

import { WorkflowValidationService } from './workflow-validation.service';

/** Workflows set up by managers (10.01–10.05) and their dry run (10.10). */
@Injectable()
export class WorkflowService {
  constructor(
    @Inject(WORKFLOW_REPOSITORY_TOKEN)
    private readonly workflows: WorkflowRepositoryPort,
    @Inject(MARKETING_QUERY_REPOSITORY_TOKEN)
    private readonly queries: MarketingQueryRepositoryPort,
    private readonly validation: WorkflowValidationService
  ) {}

  async list(): Promise<WorkflowResponseDto[]> {
    const rows = await this.workflows.findAll();
    return rows.map(row => WorkflowResponseDto.fromEntity(row));
  }

  async create(input: SaveWorkflowRequestDto): Promise<WorkflowResponseDto> {
    if ((await this.workflows.count()) >= MAX_RULES) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.TOO_MANY_RULES
      );
    }
    const row = await this.workflows.create(await this.validated(input));
    return WorkflowResponseDto.fromEntity(row);
  }

  async update(
    id: string,
    input: SaveWorkflowRequestDto
  ): Promise<WorkflowResponseDto> {
    const workflow = await this.getById(id);
    Object.assign(workflow, await this.validated(input));
    return WorkflowResponseDto.fromEntity(await this.workflows.save(workflow));
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.workflows.softDelete(id);
  }

  /** Tests the conditions on a real record; nothing is changed or sent. */
  async test(id: string, entityId: string): Promise<WorkflowTestResponseDto> {
    const workflow = await this.getById(id);
    const snapshot = await this.queries.findSnapshot(
      workflow.entityType,
      entityId
    );
    if (!snapshot) {
      throw AppException.notFound(
        MARKETING_AUTOMATION_MESSAGES.RECORD_NOT_FOUND
      );
    }
    const result = testConditions(workflow.conditions, snapshot.fields);
    return {
      passed: result.passed,
      conditions: result.results.map(row => ({
        field: row.field,
        operator: row.operator,
        expected: row.expected,
        actual:
          row.actual === null
            ? null
            : Array.isArray(row.actual)
              ? row.actual.join(', ')
              : String(row.actual),
        passed: row.passed,
      })),
      actions: result.passed ? workflow.actions : workflow.elseActions,
    };
  }

  private async getById(id: string): Promise<MarketingWorkflow> {
    const workflow = await this.workflows.findById(id);
    if (!workflow) {
      throw AppException.notFound(MARKETING_AUTOMATION_MESSAGES.RULE_NOT_FOUND);
    }
    return workflow;
  }

  private async validated(
    input: SaveWorkflowRequestDto
  ): Promise<Partial<MarketingWorkflow>> {
    const elseInput = input.elseActions ?? [];
    if (!input.actions.length && !elseInput.length) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.RULE_ACTIONS_EMPTY
      );
    }
    const watchField =
      input.event === RuleEvent.UPDATED ? (input.watchField ?? null) : null;
    if (
      watchField &&
      !this.validation.isKnownField(input.entityType, watchField)
    ) {
      throw AppException.badRequest(
        MARKETING_AUTOMATION_MESSAGES.RULE_FIELD_INVALID
      );
    }
    return {
      name: input.name.trim(),
      entityType: input.entityType,
      event: input.event,
      watchField,
      conditions: this.validation.conditions(
        input.entityType,
        input.conditions
      ),
      actions: await this.validation.actions(input.actions, input.entityType),
      elseActions: await this.validation.actions(elseInput, input.entityType),
      delayMinutes: input.delayMinutes ?? 0,
      isActive: input.isActive ?? false,
    };
  }
}
