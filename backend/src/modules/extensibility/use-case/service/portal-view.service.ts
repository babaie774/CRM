import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { PortalActor } from '@modules/portal/domain/interface';
import {
  PORTAL_ACTOR_PORT,
  PortalActorPort,
} from '@modules/portal/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  EXTENSIBILITY_MESSAGES as MSG,
  PORTAL_BLOCK_RECORDS_MAX,
} from '../../domain/constant';
import {
  ObjectRecord,
  ObjectType,
  PortalBlock,
  PortalPage,
} from '../../domain/entity';
import { PortalBlockType } from '../../domain/enum';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import {
  ObjectRecordResponseDto,
  PortalBlockViewResponseDto,
  PortalPageSummaryResponseDto,
  PortalPageViewResponseDto,
  PortalRecordRequestDto,
} from '../dto';

import { ObjectRecordService } from './object-record.service';

/** The customer's side of the page builder (24.11). */
@Injectable()
export class PortalViewService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    @Inject(PORTAL_ACTOR_PORT) private readonly actor: PortalActorPort,
    private readonly records: ObjectRecordService,
    private readonly context: RequestContextService
  ) {}

  private run<T>(work: (actor: PortalActor) => Promise<T>): Promise<T> {
    const actor = this.actor.current();
    return this.context.runAsTenantSystem(actor.tenantId, () => work(actor));
  }

  pages(): Promise<PortalPageSummaryResponseDto[]> {
    return this.run(async () => {
      const rows = await this.store
        .of(PortalPage)
        .findAll({ isPublished: true }, { sortOrder: 'ASC' });
      return rows.map(row => ({ key: row.key, title: row.title }));
    });
  }

  page(key: string): Promise<PortalPageViewResponseDto> {
    return this.run(async actor => {
      const page = await this.published(key);
      const blocks: PortalBlockViewResponseDto[] = [];
      for (const block of page.blocks) {
        blocks.push(await this.viewOf(block, actor.contactId));
      }
      return { key: page.key, title: page.title, blocks };
    });
  }

  submit(
    key: string,
    input: PortalRecordRequestDto
  ): Promise<ObjectRecordResponseDto> {
    return this.run(async actor => {
      const page = await this.published(key);
      const block = page.blocks[input.blockIndex];
      if (block?.type !== PortalBlockType.REQUEST_FORM) {
        throw AppException.badRequest(MSG.PORTAL_BLOCK_NOT_FORM);
      }
      const type = await this.typeOf(block);
      const visible = new Set(
        type.fields.filter(field => field.isPortalVisible).map(f => f.key)
      );
      const data = Object.fromEntries(
        Object.entries(input.data).filter(([fieldKey]) => visible.has(fieldKey))
      );
      const record = await this.records.createFor(
        type,
        { title: input.title, data, contactId: actor.contactId },
        true
      );
      return this.portalRecord(type, record);
    });
  }

  private async viewOf(
    block: PortalBlock,
    contactId: string
  ): Promise<PortalBlockViewResponseDto> {
    const view: PortalBlockViewResponseDto = {
      type: block.type,
      title: block.title,
      text: block.text,
      typeKey: block.typeKey,
      fields: [],
      states: [],
      records: [],
    };
    if (!block.typeKey) return view;
    const type = await this.typeOf(block);
    view.fields = type.fields.filter(field => field.isPortalVisible);
    view.states = type.states;
    if (block.type === PortalBlockType.RECORDS) {
      const rows = await this.store
        .of(ObjectRecord)
        .findAll(
          { typeId: type.id, contactId },
          { createdAt: 'DESC' },
          PORTAL_BLOCK_RECORDS_MAX
        );
      view.records = await Promise.all(
        rows.map(row => this.portalRecord(type, row))
      );
    }
    return view;
  }

  /** Only portal-visible fields leave the server. */
  private async portalRecord(
    type: ObjectType,
    record: ObjectRecord
  ): Promise<ObjectRecordResponseDto> {
    const [response] = await this.records.toResponses([record]);
    const visible = new Set(
      type.fields.filter(field => field.isPortalVisible).map(f => f.key)
    );
    return {
      ...response,
      data: Object.fromEntries(
        Object.entries(response.data).filter(([key]) => visible.has(key))
      ),
    };
  }

  private async published(key: string): Promise<PortalPage> {
    const page = await this.store
      .of(PortalPage)
      .findOne({ key, isPublished: true });
    if (!page) throw AppException.notFound(MSG.PAGE_NOT_FOUND);
    return page;
  }

  private async typeOf(block: PortalBlock): Promise<ObjectType> {
    const type = await this.store
      .of(ObjectType)
      .findOne({ key: block.typeKey ?? '' });
    if (!type) throw AppException.notFound(MSG.TYPE_NOT_FOUND);
    return type;
  }
}
