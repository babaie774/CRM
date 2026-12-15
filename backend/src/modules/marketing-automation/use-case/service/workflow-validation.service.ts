import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  MARKETING_AUTOMATION_MESSAGES,
  RULE_FIELDS,
} from '../../domain/constant';
import {
  ConditionOperator,
  RuleActionType,
  RuleEntityType,
} from '../../domain/enum';
import {
  RuleAction,
  RuleCondition,
  SEQUENCE_REPOSITORY_TOKEN,
  SequenceRepositoryPort,
} from '../../domain/interface';
import { RuleActionRequestDto, RuleConditionRequestDto } from '../dto';

const NO_VALUE = new Set([
  ConditionOperator.IS_SET,
  ConditionOperator.IS_EMPTY,
]);
const NEEDS_TEXT = new Set([RuleActionType.CREATE_TASK, RuleActionType.NOTIFY]);

const fail = (message: string): never => {
  throw AppException.badRequest(message);
};

/** Checks workflow and sequence input and keeps only the fields each action uses. */
@Injectable()
export class WorkflowValidationService {
  constructor(
    @Inject(SEQUENCE_REPOSITORY_TOKEN)
    private readonly sequences: SequenceRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  conditions(
    entityType: RuleEntityType,
    input: RuleConditionRequestDto[]
  ): RuleCondition[] {
    return input.map(condition => {
      if (!(condition.field in RULE_FIELDS[entityType])) {
        fail(MARKETING_AUTOMATION_MESSAGES.RULE_FIELD_INVALID);
      }
      return {
        field: condition.field,
        operator: condition.operator,
        value: NO_VALUE.has(condition.operator)
          ? null
          : (condition.value?.trim() ?? ''),
      };
    });
  }

  isKnownField(entityType: RuleEntityType, field: string): boolean {
    return field in RULE_FIELDS[entityType];
  }

  /** entityType null: a sequence step, which has no lead to assign. */
  async actions(
    input: RuleActionRequestDto[],
    entityType: RuleEntityType | null
  ): Promise<RuleAction[]> {
    const actions: RuleAction[] = [];
    for (const action of input) {
      actions.push(await this.action(action, entityType));
    }
    return actions;
  }

  private async action(
    input: RuleActionRequestDto,
    entityType: RuleEntityType | null
  ): Promise<RuleAction> {
    const text = input.text?.trim() ?? '';
    if (NEEDS_TEXT.has(input.type) && !text) {
      fail(MARKETING_AUTOMATION_MESSAGES.TEXT_REQUIRED);
    }
    if (input.userId && !(await this.users.isActiveMember(input.userId))) {
      fail(MARKETING_AUTOMATION_MESSAGES.USER_INVALID);
    }
    const base = { type: input.type, userId: input.userId ?? null };
    const builders: Record<RuleActionType, () => Promise<RuleAction>> = {
      [RuleActionType.CREATE_TASK]: () =>
        Promise.resolve({
          ...base,
          text,
          dueInHours: input.dueInHours ?? null,
        }),
      [RuleActionType.NOTIFY]: () => Promise.resolve({ ...base, text }),
      [RuleActionType.SEND_SMS]: () =>
        Promise.resolve({
          type: input.type,
          templateId:
            input.templateId ??
            fail(MARKETING_AUTOMATION_MESSAGES.TEMPLATE_REQUIRED),
        }),
      [RuleActionType.ASSIGN_LEAD]: () =>
        Promise.resolve(
          entityType === RuleEntityType.LEAD && input.userId
            ? base
            : fail(MARKETING_AUTOMATION_MESSAGES.RULE_ACTION_INVALID)
        ),
      [RuleActionType.ENROLL_SEQUENCE]: () => this.enrollAction(input),
    };
    return builders[input.type]();
  }

  private async enrollAction(input: RuleActionRequestDto): Promise<RuleAction> {
    const sequence = input.sequenceId
      ? await this.sequences.findById(input.sequenceId)
      : null;
    if (!sequence) fail(MARKETING_AUTOMATION_MESSAGES.SEQUENCE_REQUIRED);
    return { type: input.type, sequenceId: input.sequenceId };
  }
}
