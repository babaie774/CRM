import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import { ApprovalFlow, ApprovalStep } from '../../domain/entity';
import { ConfigKind } from '../../domain/enum';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import {
  ApprovalFlowResponseDto,
  SaveApprovalFlowRequestDto,
  toApprovalFlow,
} from '../dto';

import { ConfigVersionService } from './config-version.service';

export interface FlowShape {
  key: string;
  name: string;
  steps: ApprovalStep[];
  autoApproveBelow: string | null;
  isActive: boolean;
}

const shapeOf = (input: SaveApprovalFlowRequestDto): FlowShape => ({
  key: input.key,
  name: input.name.trim(),
  steps: input.steps.map(step => ({
    label: step.label.trim(),
    role: step.userId ? null : (step.role ?? null),
    userId: step.userId ?? null,
  })),
  autoApproveBelow:
    input.autoApproveBelow === undefined || input.autoApproveBelow === null
      ? null
      : String(input.autoApproveBelow),
  isActive: input.isActive,
});

/** Approval chains, e.g. supervisor then finance manager (24.07). */
@Injectable()
export class ApprovalFlowService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    private readonly versions: ConfigVersionService
  ) {}

  private get flows() {
    return this.store.of(ApprovalFlow);
  }

  async list(): Promise<ApprovalFlowResponseDto[]> {
    return (await this.flows.findAll({}, { name: 'ASC' })).map(toApprovalFlow);
  }

  async activeByKey(key: string): Promise<ApprovalFlow> {
    const flow = await this.flows.findOne({ key, isActive: true });
    if (!flow) throw AppException.notFound(MSG.FLOW_NOT_FOUND);
    return flow;
  }

  async save(
    id: string | null,
    input: SaveApprovalFlowRequestDto
  ): Promise<ApprovalFlowResponseDto> {
    const shape = shapeOf(input);
    this.check(shape);
    if (!id) {
      if (await this.flows.findOne({ key: shape.key })) {
        throw AppException.conflict(MSG.TYPE_KEY_TAKEN);
      }
      return toApprovalFlow(await this.createFromShape(shape, null));
    }
    const flow = await this.flows.findById(id);
    if (!flow) throw AppException.notFound(MSG.FLOW_NOT_FOUND);
    return toApprovalFlow(await this.apply(flow, shape, null));
  }

  async createFromShape(
    shape: FlowShape,
    packageKey: string | null
  ): Promise<ApprovalFlow> {
    const flow = await this.flows.create({ ...shape, packageKey, version: 1 });
    await this.versions.keep(ConfigKind.APPROVAL_FLOW, flow);
    return flow;
  }

  async restore(
    id: string,
    snapshot: Record<string, unknown>,
    version: number
  ) {
    const flow = await this.flows.findById(id);
    if (!flow) throw AppException.notFound(MSG.FLOW_NOT_FOUND);
    const old = snapshot as unknown as FlowShape;
    await this.apply(flow, { ...old, key: flow.key }, version);
  }

  private check(shape: FlowShape): void {
    if (shape.steps.some(step => !step.role && !step.userId)) {
      throw AppException.badRequest(MSG.FLOW_STEP_INVALID);
    }
  }

  private async apply(
    flow: ApprovalFlow,
    shape: FlowShape,
    restoredFrom: number | null
  ): Promise<ApprovalFlow> {
    this.check(shape);
    Object.assign(flow, {
      name: shape.name,
      steps: shape.steps,
      autoApproveBelow: shape.autoApproveBelow,
      isActive: shape.isActive,
      version: flow.version + 1,
    });
    const saved = await this.flows.save(flow);
    await this.versions.keep(
      ConfigKind.APPROVAL_FLOW,
      saved,
      restoredFrom === null ? null : `restore:${restoredFrom}`
    );
    return saved;
  }
}
