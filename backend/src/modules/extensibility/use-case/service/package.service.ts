import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  CORE_API_VERSION,
  EXT_AUDIT_PACKAGE,
  EXTENSIBILITY_MESSAGES as MSG,
  PACKAGE_CATALOG,
  PackageManifest,
} from '../../domain/constant';
import {
  ApprovalFlow,
  ObjectType,
  PackageInstall,
  PortalPage,
} from '../../domain/entity';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import { satisfiesRange } from '../../domain/util';
import { PackageResponseDto } from '../dto';

import { ApprovalFlowService } from './approval-flow.service';
import { LayoutService } from './layout.service';
import { ObjectTypeService } from './object-type.service';
import { PortalPageService } from './portal-page.service';

const contentsOf = (manifest: PackageManifest): Record<string, string[]> => ({
  objects: manifest.objects.map(item => item.name),
  flows: manifest.flows.map(item => item.name),
  pages: manifest.pages.map(item => item.title),
});

/** Installs an add-on's forms, flows and pages, if it fits (24.04, 24.09). */
@Injectable()
export class PackageService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    private readonly types: ObjectTypeService,
    private readonly layouts: LayoutService,
    private readonly flows: ApprovalFlowService,
    private readonly pages: PortalPageService,
    private readonly audit: AuditService,
    private readonly context: RequestContextService
  ) {}

  private get installs() {
    return this.store.of(PackageInstall);
  }

  async list(): Promise<PackageResponseDto[]> {
    const installed = await this.installs.findAll({});
    return PACKAGE_CATALOG.map(manifest => {
      const row = installed.find(item => item.packageKey === manifest.key);
      return {
        key: manifest.key,
        name: manifest.name,
        version: manifest.version,
        coreRange: manifest.coreRange,
        coreVersion: CORE_API_VERSION,
        isLicensed: this.isLicensed(manifest.key),
        installedVersion: row?.version ?? null,
        installedAt: row?.createdAt.toISOString() ?? null,
        blockers: this.blockersOf(manifest, installed),
        contents: contentsOf(manifest),
      };
    });
  }

  async install(key: string): Promise<PackageResponseDto> {
    const manifest = PACKAGE_CATALOG.find(item => item.key === key);
    if (!manifest) throw AppException.notFound(MSG.PACKAGE_NOT_FOUND);
    const installed = await this.installs.findAll({});
    const blockers = this.blockersOf(manifest, installed);
    if (blockers.length > 0) throw AppException.badRequest(blockers[0]);
    await this.seed(manifest);
    const row = installed.find(item => item.packageKey === key);
    const values = {
      packageKey: key,
      version: manifest.version,
      installedBy: this.context.getUserId(),
      contents: contentsOf(manifest),
    };
    if (row) await this.installs.save(Object.assign(row, values));
    else await this.installs.create(values);
    await this.audit.recordEvent({
      entityType: EXT_AUDIT_PACKAGE,
      entityId: null,
      action: row ? AuditAction.UPDATE : AuditAction.CREATE,
    });
    const listed = (await this.list()).find(item => item.key === key);
    if (!listed) throw AppException.notFound(MSG.PACKAGE_NOT_FOUND);
    return listed;
  }

  private isLicensed(key: string): boolean {
    return (this.context.getActor().packages as string[]).includes(key);
  }

  private blockersOf(
    manifest: PackageManifest,
    installed: PackageInstall[]
  ): string[] {
    const blockers: string[] = [];
    if (!this.isLicensed(manifest.key)) blockers.push(MSG.PACKAGE_NOT_LICENSED);
    if (!satisfiesRange(CORE_API_VERSION, manifest.coreRange)) {
      blockers.push(
        MSG.PACKAGE_CORE_INCOMPATIBLE(manifest.coreRange, CORE_API_VERSION)
      );
    }
    const missing = manifest.dependsOn.filter(dependency => {
      const row = installed.find(item => item.packageKey === dependency.key);
      return !row || !satisfiesRange(row.version, dependency.range);
    });
    if (missing.length > 0) {
      blockers.push(
        MSG.PACKAGE_DEPENDENCY_MISSING(
          missing
            .map(item => `${item.key} ${item.range}`)
            .join(MSG.LIST_SEPARATOR)
        )
      );
    }
    return blockers;
  }

  /** Adds what is missing; content the business already has is kept. */
  private async seed(manifest: PackageManifest): Promise<void> {
    for (const object of manifest.objects) {
      if (await this.store.of(ObjectType).findOne({ key: object.key }))
        continue;
      await this.types.createFromShape(
        {
          key: object.key,
          name: object.name,
          fields: object.fields,
          states: object.states,
          initialState: object.initialState,
          viewRoles: [],
          editRoles: [],
          isArchived: false,
        },
        manifest.key
      );
      await this.layouts.save(object.key, RoleType.AGENT, {
        sections: [{ title: object.name, fieldKeys: object.summaryFields }],
        isSummary: true,
      });
    }
    for (const flow of manifest.flows) {
      if (await this.store.of(ApprovalFlow).findOne({ key: flow.key }))
        continue;
      await this.flows.createFromShape(
        {
          key: flow.key,
          name: flow.name,
          steps: flow.steps.map(step => ({ ...step, userId: null })),
          autoApproveBelow: null,
          isActive: true,
        },
        manifest.key
      );
    }
    for (const page of manifest.pages) {
      if (await this.store.of(PortalPage).findOne({ key: page.key })) continue;
      await this.pages.createFromShape(
        { ...page, sortOrder: 0, isPublished: false },
        manifest.key
      );
    }
  }
}
