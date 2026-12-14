import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Attachment } from '../../domain/entity';
import { FILE_STORAGE_TOKEN, FileStoragePort } from '../../domain/interface';

const CONTACT_RELATED_TYPE = 'contact';

/** Deleted files (12.12); the purge removes the stored file as well. */
@Injectable()
export class AttachmentTrashProvider extends EntityTrashProvider<Attachment> {
  readonly type = 'attachment';
  readonly packageKey = PackageKey.CORE;
  protected readonly parents = {
    contact: (relatedId: string) => ({
      relatedType: CONTACT_RELATED_TYPE,
      relatedId,
    }),
  };

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Attachment) orm: Repository<Attachment>,
    context: RequestContextService,
    @Inject(FILE_STORAGE_TOKEN) private readonly storage: FileStoragePort
  ) {
    super(registry, orm, context);
  }

  async purge(ids: string[]): Promise<void> {
    const rows = await this.scoped.findBinnedByIds(ids);
    await super.purge(rows.map(row => row.id));
    for (const row of rows) await this.storage.remove(row.storageKey);
  }

  protected toItem(row: Attachment): {
    title: string;
    subtitle: string | null;
  } {
    return { title: row.fileName, subtitle: row.mimeType };
  }
}
