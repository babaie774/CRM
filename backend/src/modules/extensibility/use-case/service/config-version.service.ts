import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import { ConfigVersion } from '../../domain/entity';
import { ConfigKind } from '../../domain/enum';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import { ConfigVersionResponseDto, toConfigVersion } from '../dto';

/** Every saved configuration change keeps a full copy (24.05). */
@Injectable()
export class ConfigVersionService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    private readonly context: RequestContextService
  ) {}

  private get versions() {
    return this.store.of(ConfigVersion);
  }

  async keep(
    kind: ConfigKind,
    row: { id: string; version: number },
    note: string | null = null
  ): Promise<void> {
    await this.versions.create({
      kind,
      refId: row.id,
      version: row.version,
      snapshot: { ...row } as Record<string, unknown>,
      note,
      createdBy: this.context.findActor()?.userId ?? null,
    });
  }

  async list(
    kind: ConfigKind,
    refId: string
  ): Promise<ConfigVersionResponseDto[]> {
    const rows = await this.versions.findAll(
      { kind, refId },
      { version: 'DESC' }
    );
    return rows.map(toConfigVersion);
  }

  async get(id: string): Promise<ConfigVersion> {
    const row = await this.versions.findById(id);
    if (!row) throw AppException.notFound(MSG.VERSION_NOT_FOUND);
    return row;
  }
}
