import { randomBytes } from 'node:crypto';

import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';

import { Inject, Injectable } from '@nestjs/common';

import {
  LEAD_SOURCE_MESSAGES as M,
  LEAD_SOURCE_SECRET_MIN_LENGTH,
  LEAD_SOURCE_TOKEN_BYTES,
} from '../../domain/constant';
import {
  LeadSource,
  LeadSourceCredentials,
  LeadSourceEvent,
} from '../../domain/entity';
import { LeadSourceKind } from '../../domain/enum';
import {
  LEAD_SOURCE_REPOSITORY_TOKEN,
  LEAD_SOURCE_STORE_PORT,
  LeadSourceRepositoryPort,
  LeadSourceStorePort,
} from '../../domain/interface';
import {
  LeadSourceEventQueryRequestDto,
  LeadSourceEventResponseDto,
  LeadSourceResponseDto,
  SaveLeadSourceRequestDto,
} from '../dto';

const SECRET_KEYS = [
  'sharedSecret',
  'appSecret',
  'verifyToken',
  'pageAccessToken',
] as const;

/** Given secrets replace saved ones; an empty string clears one. */
const mergeSecrets = (
  saved: LeadSourceCredentials,
  input: SaveLeadSourceRequestDto
): LeadSourceCredentials => {
  const next: LeadSourceCredentials = { ...saved };
  for (const key of SECRET_KEYS) {
    const value = input[key];
    if (value === undefined) continue;
    if (value.trim()) next[key] = value.trim();
    else delete next[key];
  }
  return next;
};

const isReady = (kind: LeadSourceKind, secrets: LeadSourceCredentials) =>
  kind === LeadSourceKind.INSTAGRAM
    ? Boolean(
        secrets.appSecret && secrets.verifyToken && secrets.pageAccessToken
      )
    : (secrets.sharedSecret?.length ?? 0) >= LEAD_SOURCE_SECRET_MIN_LENGTH;

/** Managers set up where outside leads come from (02.13). */
@Injectable()
export class LeadSourceService {
  constructor(
    @Inject(LEAD_SOURCE_STORE_PORT) private readonly store: LeadSourceStorePort,
    @Inject(LEAD_SOURCE_REPOSITORY_TOKEN)
    private readonly sources: LeadSourceRepositoryPort
  ) {}

  async findAll(): Promise<LeadSourceResponseDto[]> {
    const rows = await this.store
      .of(LeadSource)
      .findAll({}, { createdAt: 'ASC' });
    return Promise.all(rows.map(row => this.view(row)));
  }

  async save(
    input: SaveLeadSourceRequestDto,
    id?: string
  ): Promise<LeadSourceResponseDto> {
    const table = this.store.of(LeadSource);
    const current = id ? await this.get(id) : null;
    const saved = current ? await this.sources.findCredentials(current.id) : {};
    const secrets = mergeSecrets(saved, input);
    if (!isReady(input.kind, secrets)) {
      throw AppException.badRequest(
        input.kind === LeadSourceKind.INSTAGRAM
          ? M.META_FIELDS_REQUIRED
          : M.SECRET_REQUIRED
      );
    }
    const values = {
      name: input.name.trim(),
      kind: input.kind,
      isActive: input.isActive,
      campaignId: input.campaignId ?? null,
    };
    const source = current
      ? await table.save(Object.assign(current, values))
      : await table.create({
          ...values,
          token: randomBytes(LEAD_SOURCE_TOKEN_BYTES).toString('hex'),
        });
    await this.sources.saveCredentials(source.id, secrets);
    return this.view(source);
  }

  async remove(id: string): Promise<void> {
    await this.get(id);
    await this.store.of(LeadSource).softDelete(id);
  }

  async events(
    id: string,
    query: LeadSourceEventQueryRequestDto
  ): Promise<Page<LeadSourceEventResponseDto>> {
    await this.get(id);
    const page = await this.store
      .of(LeadSourceEvent)
      .findPage({ sourceId: id }, query.toPageRequest());
    return {
      ...page,
      items: page.items.map(event =>
        LeadSourceEventResponseDto.fromEntity(event)
      ),
    };
  }

  private async get(id: string): Promise<LeadSource> {
    const source = await this.store.of(LeadSource).findById(id);
    if (!source) throw AppException.notFound(M.NOT_FOUND);
    return source;
  }

  private async view(source: LeadSource): Promise<LeadSourceResponseDto> {
    const secrets = await this.sources.findCredentials(source.id);
    return LeadSourceResponseDto.fromEntity(source, {
      shared: Boolean(secrets.sharedSecret),
      app: Boolean(secrets.appSecret),
      verify: Boolean(secrets.verifyToken),
      page: Boolean(secrets.pageAccessToken),
    });
  }
}
