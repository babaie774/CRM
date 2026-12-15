import { randomBytes } from 'node:crypto';

import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CALL_CENTER_MESSAGES,
  WEBHOOK_TOKEN_BYTES,
} from '../../domain/constant';
import { CallCenterSettings } from '../../domain/entity';
import {
  CALL_CENTER_SETTINGS_REPOSITORY_TOKEN,
  CallCenterSettingsRepositoryPort,
  CallExtension,
} from '../../domain/interface';
import {
  CallCenterSettingsResponseDto,
  CallExtensionRequestDto,
  SaveCallCenterSettingsRequestDto,
} from '../dto';

const newToken = (): string =>
  randomBytes(WEBHOOK_TOKEN_BYTES).toString('base64url');

/** Phone system link, extensions, missed-call and recording rules (06.02, 06.15). */
@Injectable()
export class CallCenterSettingsService {
  constructor(
    @Inject(CALL_CENTER_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: CallCenterSettingsRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  /** The tenant's row; made with a fresh events token the first time. */
  async current(): Promise<CallCenterSettings> {
    return (
      (await this.settings.find()) ??
      this.settings.create({ webhookToken: newToken(), extensions: [] })
    );
  }

  async get(): Promise<CallCenterSettingsResponseDto> {
    return this.toResponse(await this.current());
  }

  async save(
    input: SaveCallCenterSettingsRequestDto
  ): Promise<CallCenterSettingsResponseDto> {
    await this.current();
    const row = await this.withSecret();
    Object.assign(row, {
      dialerUrl: input.dialerUrl?.trim() || null,
      extensions: await this.checkExtensions(input.extensions),
      missedFollowUpHours: input.missedFollowUpHours,
      collisionMinutes: input.collisionMinutes,
      isRecordingEnabled: input.isRecordingEnabled,
      recordingRetentionDays: input.recordingRetentionDays ?? null,
      recordingNotice: input.recordingNotice?.trim() || null,
    });
    if (input.dialerToken !== undefined) {
      row.dialerToken = input.dialerToken?.trim() || null;
    }
    return this.toResponse(await this.settings.save(row));
  }

  async rotateToken(): Promise<CallCenterSettingsResponseDto> {
    await this.current();
    const row = await this.withSecret();
    row.webhookToken = newToken();
    return this.toResponse(await this.settings.save(row));
  }

  /** With the dialer token, for click to call. */
  async withSecret(): Promise<CallCenterSettings> {
    const row = await this.settings.findWithSecret();
    return row ?? this.current();
  }

  private async toResponse(
    row: CallCenterSettings
  ): Promise<CallCenterSettingsResponseDto> {
    const secret = await this.settings.findWithSecret();
    return CallCenterSettingsResponseDto.fromEntity(
      row,
      Boolean(secret?.dialerToken)
    );
  }

  private async checkExtensions(
    input: CallExtensionRequestDto[]
  ): Promise<CallExtension[]> {
    const seen = new Set<string>();
    for (const row of input) {
      if (seen.has(row.extension)) {
        throw AppException.badRequest(CALL_CENTER_MESSAGES.EXTENSION_DUPLICATE);
      }
      seen.add(row.extension);
      if (!(await this.users.isActiveMember(row.userId))) {
        throw AppException.badRequest(CALL_CENTER_MESSAGES.USER_INVALID);
      }
    }
    return input.map(row => ({ userId: row.userId, extension: row.extension }));
  }
}
