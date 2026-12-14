import { randomBytes } from 'node:crypto';

import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CHANNEL_TOKEN_BYTES,
  INBOX_AUDIT_CHANNEL,
  INBOX_MESSAGES as M,
} from '../../domain/constant';
import { ChannelCredentials, InboxChannel } from '../../domain/entity';
import {
  INBOX_CHANNEL_PORT,
  INBOX_STORE_PORT,
  InboxChannelPort,
  InboxStorePort,
} from '../../domain/interface';
import { missingCredentials } from '../../domain/util';
import { ChannelResponseDto, SaveChannelRequestDto } from '../dto';

const SECRET_KEYS: (keyof ChannelCredentials)[] = [
  'botToken',
  'phoneNumberId',
  'accessToken',
  'verifyToken',
];

/** Connected channels of the shared inbox; managers only (06.11, 25.02). */
@Injectable()
export class InboxChannelService {
  constructor(
    @Inject(INBOX_STORE_PORT) private readonly store: InboxStorePort,
    @Inject(INBOX_CHANNEL_PORT) private readonly channels: InboxChannelPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly audit: AuditService
  ) {}

  async list(): Promise<ChannelResponseDto[]> {
    const rows = await this.store
      .of(InboxChannel)
      .findAll({}, { createdAt: 'ASC' });
    return Promise.all(rows.map(row => this.toResponse(row)));
  }

  async save(
    id: string | null,
    input: SaveChannelRequestDto
  ): Promise<ChannelResponseDto> {
    for (const userId of new Set(input.memberIds)) {
      if (!(await this.users.isActiveMember(userId))) {
        throw AppException.badRequest(M.MEMBER_INVALID);
      }
    }
    const values = {
      name: input.name.trim(),
      isActive: input.isActive,
      isBotEnabled: input.isBotEnabled,
      greeting: input.greeting?.trim() || null,
      handoffText: input.handoffText?.trim() || null,
      botQuestions: input.botQuestions,
      memberIds: [...new Set(input.memberIds)],
    };
    const store = this.store.of(InboxChannel);
    let channel: InboxChannel;
    if (id) {
      const found = await store.findById(id);
      if (!found) throw AppException.notFound(M.CHANNEL_NOT_FOUND);
      const before = { ...found };
      Object.assign(found, values);
      channel = await store.save(found);
      await this.audit.recordChanges(INBOX_AUDIT_CHANNEL, before, channel);
    } else {
      channel = await store.create({
        ...values,
        kind: input.kind,
        token: randomBytes(CHANNEL_TOKEN_BYTES).toString('hex'),
      });
      await this.audit.recordChanges(INBOX_AUDIT_CHANNEL, {}, channel);
    }
    if (input.credentials) await this.mergeSecrets(channel, input.credentials);
    return this.toResponse(channel);
  }

  private async mergeSecrets(
    channel: InboxChannel,
    input: ChannelCredentials
  ): Promise<void> {
    const saved = await this.channels.findCredentials(channel.id);
    const next = { ...saved };
    for (const key of SECRET_KEYS) {
      const value = input[key]?.trim();
      if (value) next[key] = value;
    }
    await this.channels.saveCredentials(channel.id, next);
  }

  private async toResponse(channel: InboxChannel): Promise<ChannelResponseDto> {
    const secrets = await this.channels.findCredentials(channel.id);
    return {
      id: channel.id,
      name: channel.name,
      kind: channel.kind,
      token: channel.token,
      isActive: channel.isActive,
      isBotEnabled: channel.isBotEnabled,
      greeting: channel.greeting,
      handoffText: channel.handoffText,
      botQuestions: channel.botQuestions,
      memberIds: channel.memberIds,
      savedSecrets: SECRET_KEYS.filter(key => Boolean(secrets[key])),
      missingSecrets: missingCredentials(channel.kind, secrets),
    };
  }
}
