import { TENANT_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import { LayoutSection, ObjectType, RecordLayout } from '../../domain/entity';
import { ConfigKind } from '../../domain/enum';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import { LayoutResponseDto, SaveLayoutRequestDto } from '../dto';

import { ConfigVersionService } from './config-version.service';
import { ObjectTypeService } from './object-type.service';

const toLayout = (row: RecordLayout): LayoutResponseDto => ({
  id: row.id,
  role: row.role,
  sections: row.sections,
  isSummary: row.isSummary,
  isSaved: true,
  version: row.version,
});

/** With no saved layout a role sees every field in one section. */
const defaultLayout = (
  type: ObjectType,
  role: RoleType
): LayoutResponseDto => ({
  id: null,
  role,
  sections: [{ title: type.name, fieldKeys: type.fields.map(f => f.key) }],
  isSummary: false,
  isSaved: false,
  version: 0,
});

/** A different form per role: summary for operators, detail for managers (24.03). */
@Injectable()
export class LayoutService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    private readonly types: ObjectTypeService,
    private readonly versions: ConfigVersionService,
    private readonly context: RequestContextService
  ) {}

  private get layouts() {
    return this.store.of(RecordLayout);
  }

  async mine(typeKey: string): Promise<LayoutResponseDto> {
    const type = await this.types.viewable(typeKey);
    const role = this.context.getActor().role;
    const row = await this.layouts.findOne({ typeId: type.id, role });
    return row ? toLayout(row) : defaultLayout(type, role);
  }

  async all(typeKey: string): Promise<LayoutResponseDto[]> {
    const type = await this.types.viewable(typeKey);
    const rows = await this.layouts.findAll({ typeId: type.id });
    return TENANT_ROLES.map(role => {
      const row = rows.find(item => item.role === role);
      return row ? toLayout(row) : defaultLayout(type, role);
    });
  }

  async save(
    typeKey: string,
    role: RoleType,
    input: SaveLayoutRequestDto
  ): Promise<LayoutResponseDto> {
    const type = await this.types.viewable(typeKey);
    const sections = this.check(type, input.sections);
    const row = await this.layouts.findOne({ typeId: type.id, role });
    if (!row) {
      const created = await this.layouts.create({
        typeId: type.id,
        role,
        sections,
        isSummary: input.isSummary,
        version: 1,
      });
      await this.versions.keep(ConfigKind.LAYOUT, created);
      return toLayout(created);
    }
    return toLayout(await this.apply(row, sections, input.isSummary, null));
  }

  async restore(
    id: string,
    snapshot: Record<string, unknown>,
    version: number
  ) {
    const row = await this.layouts.findById(id);
    if (!row) throw AppException.notFound(MSG.VERSION_NOT_FOUND);
    const type = await this.store.of(ObjectType).findById(row.typeId);
    if (!type) throw AppException.notFound(MSG.TYPE_NOT_FOUND);
    const old = snapshot as unknown as RecordLayout;
    await this.apply(
      row,
      this.check(type, old.sections),
      old.isSummary,
      version
    );
  }

  private check(type: ObjectType, sections: LayoutSection[]): LayoutSection[] {
    const known = new Set(type.fields.map(field => field.key));
    const unknown = sections
      .flatMap(section => section.fieldKeys)
      .filter(key => !known.has(key));
    if (unknown.length > 0) {
      throw AppException.badRequest(
        MSG.LAYOUT_FIELD_UNKNOWN(unknown.join(MSG.LIST_SEPARATOR))
      );
    }
    return sections.map(section => ({
      title: section.title.trim(),
      fieldKeys: [...new Set(section.fieldKeys)],
    }));
  }

  private async apply(
    row: RecordLayout,
    sections: LayoutSection[],
    isSummary: boolean,
    restoredFrom: number | null
  ): Promise<RecordLayout> {
    Object.assign(row, { sections, isSummary, version: row.version + 1 });
    const saved = await this.layouts.save(row);
    await this.versions.keep(
      ConfigKind.LAYOUT,
      saved,
      restoredFrom === null ? null : `restore:${restoredFrom}`
    );
    return saved;
  }
}
