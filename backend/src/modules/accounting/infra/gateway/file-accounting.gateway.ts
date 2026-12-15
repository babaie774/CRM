import { Injectable } from '@nestjs/common';

import { AccountingProvider } from '../../domain/enum';
import {
  AccountingConnectorPort,
  AccountingSendResult,
  ExternalBalance,
  ExternalSettlement,
} from '../../domain/interface';

/**
 * Accounting software without an API (26.09): documents wait for the next
 * CSV export, and settlements and balances come back as CSV uploads.
 */
@Injectable()
export class FileAccountingGateway implements AccountingConnectorPort {
  readonly provider = AccountingProvider.FILE;

  send(): Promise<AccountingSendResult> {
    return Promise.resolve({
      externalRef: null,
      counterpartyCode: null,
      isDeferred: true,
    });
  }

  pullSettlements(): Promise<ExternalSettlement[]> {
    return Promise.resolve([]);
  }

  pullBalances(): Promise<ExternalBalance[]> {
    return Promise.resolve([]);
  }
}
