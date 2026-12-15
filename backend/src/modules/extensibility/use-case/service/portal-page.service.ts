import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import { ObjectType, PortalBlock, PortalPage } from '../../domain/entity';
import { ConfigKind, PortalBlockType } from '../../domain/enum';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import {
  PortalPageResponseDto,
  SavePortalPageRequestDto,
  toPortalPage,
} from '../dto';

import { ConfigVersionService } from './config-version.service';

export interface PageShape {
  key: string;
  title: string;
  blocks: PortalBlock[];
  sortOrder: number;
  isPublished: boolean;
}

const TYPED_BLOCKS = [PortalBlockType.RECORDS, PortalBlockType.REQUEST_FORM];

const shapeOf = (input: SavePortalPageRequestDto): PageShape => ({
  key: input.key,
  title: input.title.trim(),
  blocks: input.blocks.map(block => ({
    type: block.type,
    title: block.title.trim(),
    text:
      block.type === PortalBlockType.TEXT ? (block.text?.trim() ?? '') : null,
    typeKey: TYPED_BLOCKS.includes(block.type) ? (block.typeKey ?? null) : null,
  })),
  sortOrder: input.sortOrder,
  isPublished: input.isPublished,
});

/** Portal pages per industry, built from blocks by staff (24.11). */
@Injectable()
export class PortalPageService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    private readonly versions: ConfigVersionService
  ) {}

  private get pages() {
    return this.store.of(PortalPage);
  }

  async list(): Promise<PortalPageResponseDto[]> {
    const rows = await this.pages.findAll({}, { sortOrder: 'ASC' });
    return rows.map(toPortalPage);
  }

  async save(
    id: string | null,
    input: SavePortalPageRequestDto
  ): Promise<PortalPageResponseDto> {
    const shape = shapeOf(input);
    await this.check(shape);
    if (!id) {
      if (await this.pages.findOne({ key: shape.key })) {
        throw AppException.conflict(MSG.TYPE_KEY_TAKEN);
      }
      return toPortalPage(await this.createFromShape(shape, null));
    }
    const page = await this.pages.findById(id);
    if (!page) throw AppException.notFound(MSG.PAGE_NOT_FOUND);
    return toPortalPage(await this.apply(page, shape, null));
  }

  async createFromShape(
    shape: PageShape,
    packageKey: string | null
  ): Promise<PortalPage> {
    const page = await this.pages.create({ ...shape, packageKey, version: 1 });
    await this.versions.keep(ConfigKind.PORTAL_PAGE, page);
    return page;
  }

  async restore(
    id: string,
    snapshot: Record<string, unknown>,
    version: number
  ) {
    const page = await this.pages.findById(id);
    if (!page) throw AppException.notFound(MSG.PAGE_NOT_FOUND);
    const old = snapshot as unknown as PageShape;
    await this.check(old);
    await this.apply(page, { ...old, key: page.key }, version);
  }

  private async check(shape: PageShape): Promise<void> {
    for (const block of shape.blocks) {
      if (!TYPED_BLOCKS.includes(block.type)) continue;
      const type = block.typeKey
        ? await this.store.of(ObjectType).findOne({ key: block.typeKey })
        : null;
      if (!type) throw AppException.badRequest(MSG.PAGE_BLOCK_INVALID);
    }
  }

  private async apply(
    page: PortalPage,
    shape: PageShape,
    restoredFrom: number | null
  ): Promise<PortalPage> {
    Object.assign(page, {
      title: shape.title,
      blocks: shape.blocks,
      sortOrder: shape.sortOrder,
      isPublished: shape.isPublished,
      version: page.version + 1,
    });
    const saved = await this.pages.save(page);
    await this.versions.keep(
      ConfigKind.PORTAL_PAGE,
      saved,
      restoredFrom === null ? null : `restore:${restoredFrom}`
    );
    return saved;
  }
}
