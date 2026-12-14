import { isPublicHttpsUrl } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { ACCOUNTING_MESSAGES } from '../../domain/constant';
import { AccountingConnection } from '../../domain/entity';
import { AccountingProvider } from '../../domain/enum';
import {
  ACCOUNTING_CONNECTION_REPOSITORY_TOKEN,
  ACCOUNTING_CONNECTORS_TOKEN,
  AccountingConnectionRepositoryPort,
  AccountingConnectorPort,
  AccountingEndpoint,
} from '../../domain/interface';
import {
  AccountingConnectionResponseDto,
  SaveAccountingConnectionRequestDto,
} from '../dto';

/** The tenant's accounting connection and the adapter it uses (26.01). */
@Injectable()
export class AccountingConnectionService {
  constructor(
    @Inject(ACCOUNTING_CONNECTION_REPOSITORY_TOKEN)
    private readonly connections: AccountingConnectionRepositoryPort,
    @Inject(ACCOUNTING_CONNECTORS_TOKEN)
    private readonly connectors: AccountingConnectorPort[]
  ) {}

  async findOne(): Promise<AccountingConnectionResponseDto | null> {
    const connection = await this.connections.find();
    if (!connection) return null;
    const endpoint = await this.connections.findEndpoint();
    return AccountingConnectionResponseDto.fromEntity(
      connection,
      Boolean(endpoint?.apiToken)
    );
  }

  async save(
    input: SaveAccountingConnectionRequestDto
  ): Promise<AccountingConnectionResponseDto> {
    const baseUrl = input.baseUrl?.trim() || null;
    if (
      input.provider === AccountingProvider.HTTP_JSON &&
      (!baseUrl || !isPublicHttpsUrl(baseUrl))
    ) {
      throw AppException.badRequest(ACCOUNTING_MESSAGES.URL_REQUIRED);
    }
    await this.connections.save({
      name: input.name.trim(),
      provider: input.provider,
      isActive: input.isActive,
      baseUrl: input.provider === AccountingProvider.HTTP_JSON ? baseUrl : null,
      currency: input.currency,
      rounding: input.rounding,
      ownership: { ...input.ownership },
      ...(input.preset ? { preset: input.preset } : {}),
      ...(input.apiToken === undefined
        ? {}
        : { apiToken: input.apiToken.trim() || null }),
    });
    return (await this.findOne()) as AccountingConnectionResponseDto;
  }

  /** The active connection, or a 400 when there is none. */
  async getActive(): Promise<AccountingConnection> {
    const connection = await this.connections.find();
    if (!connection?.isActive) {
      throw AppException.badRequest(ACCOUNTING_MESSAGES.CONNECTION_MISSING);
    }
    return connection;
  }

  findActive(): Promise<AccountingConnection | null> {
    return this.connections
      .find()
      .then(connection => (connection?.isActive ? connection : null));
  }

  async endpoint(): Promise<AccountingEndpoint> {
    return (
      (await this.connections.findEndpoint()) ?? {
        baseUrl: null,
        apiToken: null,
      }
    );
  }

  connector(provider: AccountingProvider): AccountingConnectorPort {
    const connector = this.connectors.find(item => item.provider === provider);
    if (!connector) throw new Error(`No adapter for ${provider}`);
    return connector;
  }

  markPulled(at: Date): Promise<AccountingConnection> {
    return this.connections.save({ settlementsPulledAt: at });
  }

  markReconciled(at: Date): Promise<AccountingConnection> {
    return this.connections.save({ lastReconciledAt: at });
  }
}
