import {
  MESSAGE_SENDER_PORT,
  MessageSenderPort,
} from '@modules/communication/use-case/port';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';
import {
  TASK_CREATION_PORT,
  TaskCreationPort,
} from '@modules/task/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  DEFAULT_TASK_DUE_HOURS,
  MARKETING_AUTOMATION_NOTES,
} from '../../domain/constant';
import { RuleActionType, RuleEntityType } from '../../domain/enum';
import { RuleAction } from '../../domain/interface';
import { hoursFrom } from '../../domain/util';

import { EnrollmentService } from './enrollment.service';

/** Who and what an action is about. */
export interface ActionTarget {
  contactId: string | null;
  ownerUserId: string | null;
  relatedType: string;
  relatedId: string;
}

/** What happened to one action: done, or skipped with why. */
export interface ActionOutcome {
  type: RuleActionType;
  isDone: boolean;
  note?: string;
}

const RECORD_LINKS: Record<string, string> = {
  [RuleEntityType.LEAD]: '/leads/',
  [RuleEntityType.DEAL]: '/pipeline?deal=',
  [RuleEntityType.CONTACT]: '/contacts/',
};

/** Carries out workflow actions and sequence steps (10.03, 07.10). */
@Injectable()
export class WorkflowActionService {
  constructor(
    @Inject(TASK_CREATION_PORT) private readonly tasks: TaskCreationPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    @Inject(MESSAGE_SENDER_PORT) private readonly messages: MessageSenderPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    private readonly enrollments: EnrollmentService
  ) {}

  async runAll(
    actions: RuleAction[],
    target: ActionTarget
  ): Promise<ActionOutcome[]> {
    const outcomes: ActionOutcome[] = [];
    for (const action of actions) {
      outcomes.push(await this.run(action, target));
    }
    return outcomes;
  }

  run(action: RuleAction, target: ActionTarget): Promise<ActionOutcome> {
    const runners: Record<RuleActionType, () => Promise<ActionOutcome>> = {
      [RuleActionType.CREATE_TASK]: () => this.createTask(action, target),
      [RuleActionType.NOTIFY]: () => this.notify(action, target),
      [RuleActionType.SEND_SMS]: () => this.sendSms(action, target),
      [RuleActionType.ASSIGN_LEAD]: () => this.assignLead(action, target),
      [RuleActionType.ENROLL_SEQUENCE]: () => this.enroll(action, target),
    };
    return runners[action.type]();
  }

  private async createTask(
    action: RuleAction,
    target: ActionTarget
  ): Promise<ActionOutcome> {
    const assignee = action.userId ?? target.ownerUserId;
    if (!assignee) return skipped(action, 'no_assignee');
    const taskId = await this.tasks.createForSystem({
      title: action.text ?? '',
      dueAt: hoursFrom(new Date(), action.dueInHours ?? DEFAULT_TASK_DUE_HOURS),
      assigneeUserId: assignee,
      contactId: target.contactId,
      relatedType: target.relatedType,
      relatedId: target.relatedId,
    });
    return taskId ? done(action) : skipped(action, 'assignee_inactive');
  }

  private async notify(
    action: RuleAction,
    target: ActionTarget
  ): Promise<ActionOutcome> {
    const userId = action.userId ?? target.ownerUserId;
    if (!userId) return skipped(action, 'no_recipient');
    const prefix = RECORD_LINKS[target.relatedType];
    await this.notifier.notify({
      userIds: [userId],
      title: MARKETING_AUTOMATION_NOTES.NOTIFY_TITLE,
      body: action.text ?? undefined,
      link: prefix ? `${prefix}${target.relatedId}` : undefined,
    });
    return done(action);
  }

  /** Never to a contact who asked not to be contacted (27.10). */
  private async sendSms(
    action: RuleAction,
    target: ActionTarget
  ): Promise<ActionOutcome> {
    if (!target.contactId || !action.templateId) {
      return skipped(action, 'no_contact');
    }
    const info = await this.contacts.findMessagingInfo(target.contactId);
    if (!info?.phone) return skipped(action, 'no_phone');
    if (info.isDoNotContact) return skipped(action, 'do_not_contact');
    await this.messages.sendSms({
      contactId: target.contactId,
      templateId: action.templateId,
      relatedType: target.relatedType,
      relatedId: target.relatedId,
    });
    return done(action);
  }

  private async assignLead(
    action: RuleAction,
    target: ActionTarget
  ): Promise<ActionOutcome> {
    if (target.relatedType !== RuleEntityType.LEAD || !action.userId) {
      return skipped(action, 'not_a_lead');
    }
    await this.leads.assignBySystem(
      target.relatedId,
      action.userId,
      MARKETING_AUTOMATION_NOTES.ASSIGNED_BY_WORKFLOW
    );
    return done(action);
  }

  private async enroll(
    action: RuleAction,
    target: ActionTarget
  ): Promise<ActionOutcome> {
    if (!target.contactId || !action.sequenceId) {
      return skipped(action, 'no_contact');
    }
    const isAdded = await this.enrollments.enrollForSystem(action.sequenceId, {
      contactId: target.contactId,
      ownerUserId: target.ownerUserId,
      relatedType: target.relatedType,
      relatedId: target.relatedId,
    });
    return isAdded ? done(action) : skipped(action, 'already_enrolled');
  }
}

const done = (action: RuleAction): ActionOutcome => ({
  type: action.type,
  isDone: true,
});

const skipped = (action: RuleAction, note: string): ActionOutcome => ({
  type: action.type,
  isDone: false,
  note,
});
