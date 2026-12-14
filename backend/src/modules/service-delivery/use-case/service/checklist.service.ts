import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  SERVICE_DELIVERY_MESSAGES as M,
  SD_LIST_MAX,
} from '../../domain/constant';
import { ServiceChecklist } from '../../domain/entity';
import {
  SD_STORE_PORT,
  ServiceDeliveryStorePort,
} from '../../domain/interface';
import { ChecklistResponseDto, SaveChecklistRequestDto } from '../dto';

const toResponse = (row: ServiceChecklist): ChecklistResponseDto => ({
  id: row.id,
  name: row.name,
  steps: row.steps,
  isActive: row.isActive,
});

/** Reusable step lists for a kind of service (25.16). */
@Injectable()
export class ChecklistService {
  constructor(
    @Inject(SD_STORE_PORT) private readonly store: ServiceDeliveryStorePort
  ) {}

  async list(): Promise<ChecklistResponseDto[]> {
    const rows = await this.store
      .of(ServiceChecklist)
      .findAll({}, { name: 'ASC' }, SD_LIST_MAX);
    return rows.map(toResponse);
  }

  async find(id: string): Promise<ServiceChecklist> {
    const row = await this.store.of(ServiceChecklist).findById(id);
    if (!row) throw AppException.notFound(M.CHECKLIST_NOT_FOUND);
    return row;
  }

  async save(
    id: string | null,
    input: SaveChecklistRequestDto
  ): Promise<ChecklistResponseDto> {
    const steps = input.steps.map(step => ({
      label: step.label.trim(),
      hint: step.hint?.trim() || null,
    }));
    const table = this.store.of(ServiceChecklist);
    if (!id) {
      return toResponse(
        await table.create({
          name: input.name.trim(),
          steps,
          isActive: input.isActive,
        })
      );
    }
    const row = await this.find(id);
    row.name = input.name.trim();
    row.steps = steps;
    row.isActive = input.isActive;
    return toResponse(await table.save(row));
  }
}
