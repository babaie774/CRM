import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import { ObjectField, ObjectState, ObjectType } from '../../domain/entity';
import { ConfigKind, ObjectFieldType } from '../../domain/enum';
import {
  EXT_QUERY_PORT,
  EXT_STORE_PORT,
  ExtQueryPort,
  ExtStorePort,
} from '../../domain/interface';
import {
  breakingChanges,
  roleAllowed,
  statesAreValid,
} from '../../domain/util';
import {
  ObjectTypeResponseDto,
  SaveObjectTypeRequestDto,
  toObjectType,
} from '../dto';

import { ConfigVersionService } from './config-version.service';

export interface ObjectTypeShape {
  key: string;
  name: string;
  fields: ObjectField[];
  states: ObjectState[];
  initialState: string;
  viewRoles: RoleType[];
  editRoles: RoleType[];
  isArchived: boolean;
}

const shapeOf = (input: SaveObjectTypeRequestDto): ObjectTypeShape => ({
  key: input.key,
  name: input.name.trim(),
  fields: input.fields.map(field => ({
    key: field.key,
    label: field.label.trim(),
    type: field.type,
    options:
      field.type === ObjectFieldType.SELECT
        ? (field.options ?? []).map(option => option.trim()).filter(Boolean)
        : [],
    isRequired: field.isRequired ?? false,
    isPortalVisible: field.isPortalVisible ?? false,
  })),
  states: input.states.map(state => ({
    key: state.key,
    label: state.label.trim(),
    next: [...new Set(state.next)],
  })),
  initialState: input.initialState,
  viewRoles: input.viewRoles ?? [],
  editRoles: input.editRoles ?? [],
  isArchived: input.isArchived ?? false,
});

/** Record types the business defines (24.01) and their versions (24.05). */
@Injectable()
export class ObjectTypeService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    @Inject(EXT_QUERY_PORT) private readonly query: ExtQueryPort,
    private readonly versions: ConfigVersionService,
    private readonly context: RequestContextService
  ) {}

  private get types() {
    return this.store.of(ObjectType);
  }

  private role(): RoleType {
    return this.context.getActor().role;
  }

  async list(): Promise<ObjectTypeResponseDto[]> {
    const role = this.role();
    const rows = await this.types.findAll({}, { name: 'ASC' });
    return rows
      .filter(row => roleAllowed(row.viewRoles, role))
      .map(row => toObjectType(row, roleAllowed(row.editRoles, role)));
  }

  async getOne(key: string): Promise<ObjectTypeResponseDto> {
    const type = await this.viewable(key);
    return toObjectType(type, roleAllowed(type.editRoles, this.role()));
  }

  /** The type by key, if the caller's role may see it. */
  async viewable(key: string): Promise<ObjectType> {
    const type = await this.types.findOne({ key });
    if (!type) throw AppException.notFound(MSG.TYPE_NOT_FOUND);
    if (!roleAllowed(type.viewRoles, this.role())) {
      throw AppException.forbidden(MSG.NO_VIEW_ACCESS);
    }
    return type;
  }

  async editable(key: string): Promise<ObjectType> {
    const type = await this.viewable(key);
    if (type.isArchived || !roleAllowed(type.editRoles, this.role())) {
      throw AppException.forbidden(MSG.NO_EDIT_ACCESS);
    }
    return type;
  }

  async create(
    input: SaveObjectTypeRequestDto
  ): Promise<ObjectTypeResponseDto> {
    const shape = shapeOf(input);
    this.check(shape);
    if (await this.types.findOne({ key: shape.key })) {
      throw AppException.conflict(MSG.TYPE_KEY_TAKEN);
    }
    const type = await this.createFromShape(shape, null);
    return toObjectType(type, true);
  }

  async createFromShape(
    shape: ObjectTypeShape,
    packageKey: string | null
  ): Promise<ObjectType> {
    const type = await this.types.create({ ...shape, packageKey, version: 1 });
    await this.versions.keep(ConfigKind.OBJECT_TYPE, type);
    return type;
  }

  async update(
    key: string,
    input: SaveObjectTypeRequestDto
  ): Promise<ObjectTypeResponseDto> {
    const type = await this.types.findOne({ key });
    if (!type) throw AppException.notFound(MSG.TYPE_NOT_FOUND);
    const saved = await this.apply(type, { ...shapeOf(input), key }, null);
    return toObjectType(saved, true);
  }

  /** Puts back an older copy, if saved records still fit it (24.05). */
  async restore(
    id: string,
    snapshot: Record<string, unknown>,
    version: number
  ) {
    const type = await this.types.findById(id);
    if (!type) throw AppException.notFound(MSG.TYPE_NOT_FOUND);
    const old = snapshot as unknown as ObjectTypeShape;
    await this.apply(
      type,
      {
        key: type.key,
        name: old.name,
        fields: old.fields,
        states: old.states,
        initialState: old.initialState,
        viewRoles: old.viewRoles,
        editRoles: old.editRoles,
        isArchived: old.isArchived,
      },
      version
    );
  }

  private async apply(
    type: ObjectType,
    shape: ObjectTypeShape,
    restoredFrom: number | null
  ): Promise<ObjectType> {
    this.check(shape);
    const problems = breakingChanges(
      type,
      shape,
      await this.query.schemaUse(type.id)
    );
    if (problems.length > 0) {
      throw AppException.conflict(
        MSG.BREAKING_CHANGE(problems.join(MSG.LIST_SEPARATOR))
      );
    }
    Object.assign(type, shape, { version: type.version + 1 });
    const saved = await this.types.save(type);
    await this.versions.keep(
      ConfigKind.OBJECT_TYPE,
      saved,
      restoredFrom === null ? null : `restore:${restoredFrom}`
    );
    return saved;
  }

  private check(shape: ObjectTypeShape): void {
    const keys = shape.fields.map(field => field.key);
    if (new Set(keys).size !== keys.length) {
      throw AppException.badRequest(MSG.FIELD_KEYS_DUPLICATE);
    }
    const hasEmptySelect = shape.fields.some(
      field =>
        field.type === ObjectFieldType.SELECT && field.options.length === 0
    );
    if (hasEmptySelect) throw AppException.badRequest(MSG.SELECT_NEEDS_OPTIONS);
    if (!statesAreValid(shape.states, shape.initialState)) {
      throw AppException.badRequest(MSG.STATES_INVALID);
    }
  }
}
