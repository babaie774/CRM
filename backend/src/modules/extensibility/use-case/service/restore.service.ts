import { Injectable } from '@nestjs/common';

import { ConfigKind } from '../../domain/enum';
import { ConfigVersionResponseDto } from '../dto';

import { ApprovalFlowService } from './approval-flow.service';
import { ConfigVersionService } from './config-version.service';
import { LayoutService } from './layout.service';
import { ObjectTypeService } from './object-type.service';
import { PortalPageService } from './portal-page.service';
import { RelationService } from './relation.service';

/** Puts back an older copy of any configuration (24.05). */
@Injectable()
export class RestoreService {
  constructor(
    private readonly versions: ConfigVersionService,
    private readonly types: ObjectTypeService,
    private readonly relations: RelationService,
    private readonly layouts: LayoutService,
    private readonly flows: ApprovalFlowService,
    private readonly pages: PortalPageService
  ) {}

  async restore(versionId: string): Promise<ConfigVersionResponseDto[]> {
    const row = await this.versions.get(versionId);
    const restorers: Record<ConfigKind, typeof this.types.restore> = {
      [ConfigKind.OBJECT_TYPE]: (...args) => this.types.restore(...args),
      [ConfigKind.RELATION_TYPE]: (...args) => this.relations.restore(...args),
      [ConfigKind.LAYOUT]: (...args) => this.layouts.restore(...args),
      [ConfigKind.APPROVAL_FLOW]: (...args) => this.flows.restore(...args),
      [ConfigKind.PORTAL_PAGE]: (...args) => this.pages.restore(...args),
    };
    await restorers[row.kind](row.refId, row.snapshot, row.version);
    return this.versions.list(row.kind, row.refId);
  }
}
