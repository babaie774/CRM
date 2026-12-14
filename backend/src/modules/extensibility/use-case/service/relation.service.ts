import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { anyOf } from '@modules/base/repository/domain/type';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import {
  ObjectRecord,
  ObjectType,
  RecordLink,
  RelationType,
} from '../../domain/entity';
import {
  CONTACT_SIDE,
  ConfigKind,
  RelationCardinality,
} from '../../domain/enum';
import {
  EXT_QUERY_PORT,
  EXT_STORE_PORT,
  ExtQueryPort,
  ExtStorePort,
} from '../../domain/interface';
import {
  CreateLinkRequestDto,
  RecordLinkResponseDto,
  RelationTypeResponseDto,
  SaveRelationTypeRequestDto,
  toRelationType,
} from '../dto';

import { ConfigVersionService } from './config-version.service';

type RelationShape = Omit<SaveRelationTypeRequestDto, never>;

/** Links between contacts and records, with how many each side may have (24.02). */
@Injectable()
export class RelationService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    @Inject(EXT_QUERY_PORT) private readonly query: ExtQueryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly versions: ConfigVersionService
  ) {}

  private get relations() {
    return this.store.of(RelationType);
  }

  private get links() {
    return this.store.of(RecordLink);
  }

  async list(): Promise<RelationTypeResponseDto[]> {
    const rows = await this.relations.findAll({}, { label: 'ASC' });
    return rows.map(toRelationType);
  }

  async save(
    id: string | null,
    input: SaveRelationTypeRequestDto
  ): Promise<RelationTypeResponseDto> {
    await this.checkSides(input);
    const shape: RelationShape = {
      ...input,
      label: input.label.trim(),
      inverseLabel: input.inverseLabel.trim(),
    };
    if (!id) {
      if (await this.relations.findOne({ key: input.key })) {
        throw AppException.conflict(MSG.TYPE_KEY_TAKEN);
      }
      const row = await this.relations.create({ ...shape, version: 1 });
      await this.versions.keep(ConfigKind.RELATION_TYPE, row);
      return toRelationType(row);
    }
    return toRelationType(await this.apply(await this.get(id), shape, null));
  }

  async restore(
    id: string,
    snapshot: Record<string, unknown>,
    version: number
  ) {
    const shape = snapshot as unknown as RelationShape;
    await this.checkSides(shape);
    await this.apply(await this.get(id), shape, version);
  }

  async linksOf(recordId: string): Promise<RecordLinkResponseDto[]> {
    const rows = [
      ...(await this.links.findAll({ fromId: recordId })),
      ...(await this.links.findAll({ toId: recordId })),
    ];
    if (rows.length === 0) return [];
    const relations = await this.relations.findAll({
      id: anyOf([...new Set(rows.map(row => row.relationTypeId))]),
    });
    const byId = new Map(relations.map(row => [row.id, row]));
    const otherIds = rows.map(row =>
      row.fromId === recordId ? row.toId : row.fromId
    );
    const titles = await this.titlesOf(otherIds);
    return rows.flatMap(row => {
      const relation = byId.get(row.relationTypeId);
      if (!relation) return [];
      const isFrom = row.fromId === recordId;
      const otherId = isFrom ? row.toId : row.fromId;
      return [
        {
          id: row.id,
          relationTypeId: row.relationTypeId,
          label: isFrom ? relation.label : relation.inverseLabel,
          otherId,
          otherTitle: titles.get(otherId) ?? '—',
          otherSide: isFrom ? relation.toSide : relation.fromSide,
        },
      ];
    });
  }

  async link(input: CreateLinkRequestDto): Promise<void> {
    const relation = await this.get(input.relationTypeId);
    const isOnSides =
      (await this.isOnSide(relation.fromSide, input.fromId)) &&
      (await this.isOnSide(relation.toSide, input.toId));
    if (!isOnSides) throw AppException.badRequest(MSG.LINK_SIDE_MISMATCH);
    const existing = await this.links.findOne({
      relationTypeId: relation.id,
      fromId: input.fromId,
      toId: input.toId,
    });
    if (existing) throw AppException.conflict(MSG.LINK_EXISTS);
    await this.checkCardinality(relation, input);
    await this.links.create({
      relationTypeId: relation.id,
      fromId: input.fromId,
      toId: input.toId,
    });
  }

  async unlink(id: string): Promise<void> {
    const row = await this.links.findById(id);
    if (!row) throw AppException.notFound(MSG.LINK_NOT_FOUND);
    await this.links.softDelete(id);
  }

  private async checkCardinality(
    relation: RelationType,
    input: CreateLinkRequestDto
  ): Promise<void> {
    if (relation.cardinality === RelationCardinality.MANY_TO_MANY) return;
    const toTaken = await this.query.countLinks(relation.id, 'to', input.toId);
    const fromTaken =
      relation.cardinality === RelationCardinality.ONE_TO_ONE
        ? await this.query.countLinks(relation.id, 'from', input.fromId)
        : 0;
    if (toTaken > 0 || fromTaken > 0) {
      throw AppException.badRequest(MSG.LINK_LIMIT);
    }
  }

  private async isOnSide(side: string, id: string): Promise<boolean> {
    if (side === CONTACT_SIDE) return this.contacts.exists(id);
    const type = await this.store.of(ObjectType).findOne({ key: side });
    if (!type) return false;
    return (
      (await this.store.of(ObjectRecord).count({ id, typeId: type.id })) > 0
    );
  }

  private async titlesOf(ids: string[]): Promise<Map<string, string>> {
    const records = await this.store
      .of(ObjectRecord)
      .findAll({ id: anyOf(ids) });
    const titles = new Map(records.map(row => [row.id, row.title]));
    const rest = ids.filter(id => !titles.has(id));
    if (rest.length > 0) {
      (await this.contacts.findNames(rest)).forEach((name, id) =>
        titles.set(id, name)
      );
    }
    return titles;
  }

  private async checkSides(input: RelationShape): Promise<void> {
    for (const side of [input.fromSide, input.toSide]) {
      const isKnown =
        side === CONTACT_SIDE ||
        Boolean(await this.store.of(ObjectType).findOne({ key: side }));
      if (!isKnown) throw AppException.badRequest(MSG.RELATION_SIDE_INVALID);
    }
  }

  private async get(id: string): Promise<RelationType> {
    const row = await this.relations.findById(id);
    if (!row) throw AppException.notFound(MSG.RELATION_NOT_FOUND);
    return row;
  }

  private async apply(
    row: RelationType,
    shape: RelationShape,
    restoredFrom: number | null
  ): Promise<RelationType> {
    const changed = (['fromSide', 'toSide', 'cardinality'] as const).filter(
      key => row[key] !== shape[key]
    );
    const isUsed =
      changed.length > 0 &&
      (await this.links.count({ relationTypeId: row.id })) > 0;
    if (isUsed) {
      throw AppException.conflict(
        MSG.BREAKING_CHANGE(changed.join(MSG.LIST_SEPARATOR))
      );
    }
    Object.assign(row, {
      label: shape.label,
      inverseLabel: shape.inverseLabel,
      fromSide: shape.fromSide,
      toSide: shape.toSide,
      cardinality: shape.cardinality,
      version: row.version + 1,
    });
    const saved = await this.relations.save(row);
    await this.versions.keep(
      ConfigKind.RELATION_TYPE,
      saved,
      restoredFrom === null ? null : `restore:${restoredFrom}`
    );
    return saved;
  }
}
