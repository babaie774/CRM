import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { RoleType } from '@modules/base/auth/domain/enum';
import {
  ApiKeyIdentity,
  ApiKeyVerifier,
} from '@modules/base/auth/domain/interface';
import { ApiKeyVerifierRegistry } from '@modules/base/auth/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

import {
  API_KEY_MAX_ACTIVE,
  API_KEY_TEST_DAYS,
  API_KEY_TOUCH_INTERVAL_MS,
  INTEGRATION_MESSAGES,
} from '../../domain/constant';
import {
  API_KEY_LOOKUP_REPOSITORY_TOKEN,
  API_KEY_REPOSITORY_TOKEN,
  ApiKeyLookupRepositoryPort,
  ApiKeyRepositoryPort,
} from '../../domain/interface';
import { createApiKey, hashApiKey } from '../../domain/util';
import {
  ApiKeyResponseDto,
  CreateApiKeyRequestDto,
  CreatedApiKeyResponseDto,
} from '../dto';

const API_KEY_AUDIT_ENTITY = 'api_key';
const DAY_MS = 86_400_000;

/**
 * API keys for external systems (16.04). A key acts as a MANAGER of its
 * tenant on behalf of its creator, read-only unless created with write.
 */
@Injectable()
export class ApiKeyService implements ApiKeyVerifier, OnModuleInit {
  constructor(
    @Inject(API_KEY_REPOSITORY_TOKEN)
    private readonly keys: ApiKeyRepositoryPort,
    @Inject(API_KEY_LOOKUP_REPOSITORY_TOKEN)
    private readonly lookup: ApiKeyLookupRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly registry: ApiKeyVerifierRegistry,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  async findAll(): Promise<ApiKeyResponseDto[]> {
    const rows = await this.keys.findAll();
    return rows.map(row => ApiKeyResponseDto.fromEntity(row));
  }

  async create(
    input: CreateApiKeyRequestDto
  ): Promise<CreatedApiKeyResponseDto> {
    if ((await this.keys.countActive(new Date())) >= API_KEY_MAX_ACTIVE) {
      throw AppException.badRequest(INTEGRATION_MESSAGES.KEY_LIMIT);
    }
    const created = createApiKey();
    const isTest = input.isTest ?? false;
    const row = await this.keys.create({
      name: input.name.trim(),
      displayPrefix: created.displayPrefix,
      keyHash: created.hash,
      canWrite: !isTest && (input.canWrite ?? false),
      sections: input.sections ?? null,
      isTest,
      expiresAt: isTest
        ? new Date(Date.now() + API_KEY_TEST_DAYS * DAY_MS)
        : input.expiresAt
          ? new Date(input.expiresAt)
          : null,
      createdByUserId: this.context.getUserId(),
    });
    await this.record(row.id, AuditAction.CREATE);
    return { ...ApiKeyResponseDto.fromEntity(row), key: created.key };
  }

  async revoke(id: string): Promise<ApiKeyResponseDto> {
    const key = await this.keys.findById(id);
    if (!key) throw AppException.notFound(INTEGRATION_MESSAGES.KEY_NOT_FOUND);
    key.revokedAt ??= new Date();
    const saved = await this.keys.save(key);
    await this.record(id, AuditAction.DELETE);
    return ApiKeyResponseDto.fromEntity(saved);
  }

  /** Called by the auth guard for every request with an X-Api-Key header. */
  async verify(rawKey: string): Promise<ApiKeyIdentity | null> {
    const key = await this.lookup.findByHash(hashApiKey(rawKey));
    const now = new Date();
    if (!key || key.revokedAt || (key.expiresAt && key.expiresAt <= now)) {
      return null;
    }
    const tenant = await this.tenants.findAccessById(key.tenantId);
    if (!tenant?.isActive) return null;
    if (
      !key.lastUsedAt ||
      now.getTime() - key.lastUsedAt.getTime() > API_KEY_TOUCH_INTERVAL_MS
    ) {
      await this.lookup.touch(key.id, now);
    }
    return {
      keyId: key.id,
      tenantId: key.tenantId,
      userId: key.createdByUserId,
      role: RoleType.MANAGER,
      packages: tenant.packages,
      canWrite: key.canWrite,
      sections: key.sections,
    };
  }

  private record(id: string, action: AuditAction): Promise<void> {
    return this.audit.recordEvent({
      entityType: API_KEY_AUDIT_ENTITY,
      entityId: id,
      action,
    });
  }
}
