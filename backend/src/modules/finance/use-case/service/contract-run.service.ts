import { addDaysToDate, todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  INVOICE_DRAFT_PORT,
  InvoiceDraftPort,
} from '@modules/invoice/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  CONTRACT_CATCH_UP_MAX,
  CONTRACT_DUE_DAYS,
  CONTRACT_RUN_BATCH,
  FINANCE_MESSAGES,
  MONTHS_IN_PERIOD,
} from '../../domain/constant';
import { RecurringContract } from '../../domain/entity';
import { ContractStatus } from '../../domain/enum';
import {
  CONTRACT_REPOSITORY_TOKEN,
  ContractRepositoryPort,
} from '../../domain/interface';
import { addJalaliMonths } from '../../domain/util';
import { ContractRunResponseDto } from '../dto';

import { ContractService } from './contract.service';
import { PayLinkService } from './pay-link.service';

const JALALI_DATE = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

const jalali = (date: string): string =>
  JALALI_DATE.format(new Date(`${date}T12:00:00Z`));

/** Turns due contract periods into invoices (18.17). */
@Injectable()
export class ContractRunService {
  private readonly logger = new Logger(ContractRunService.name);

  constructor(
    @Inject(CONTRACT_REPOSITORY_TOKEN)
    private readonly contracts: ContractRepositoryPort,
    @Inject(INVOICE_DRAFT_PORT) private readonly invoices: InvoiceDraftPort,
    private readonly contractService: ContractService,
    private readonly payLinks: PayLinkService
  ) {}

  /** The worker's daily run for the current tenant; returns invoices made. */
  async runDue(today: string): Promise<number> {
    let made = 0;
    for (const contract of await this.contracts.findDue(
      today,
      CONTRACT_RUN_BATCH
    )) {
      for (let round = 0; round < CONTRACT_CATCH_UP_MAX; round += 1) {
        if (!this.isDue(contract, today)) break;
        await this.invoicePeriod(contract);
        made += 1;
      }
      await this.closeIfEnded(contract);
    }
    return made;
  }

  /** Invoices the next period now, ahead of its date. */
  async invoiceNow(id: string): Promise<ContractRunResponseDto> {
    const contract = await this.contractService.getOpen(id);
    if (contract.endDate && contract.nextInvoiceDate > contract.endDate) {
      throw AppException.badRequest(FINANCE_MESSAGES.CONTRACT_CLOSED);
    }
    const invoice = await this.invoicePeriod(contract);
    await this.closeIfEnded(contract);
    return {
      invoiceId: invoice.id,
      invoiceNumber: invoice.number,
      contract: await this.contractService.getOne(id),
    };
  }

  private isDue(contract: RecurringContract, today: string): boolean {
    return (
      contract.status === ContractStatus.ACTIVE &&
      contract.nextInvoiceDate <= today &&
      (!contract.endDate || contract.nextInvoiceDate <= contract.endDate)
    );
  }

  private async invoicePeriod(
    contract: RecurringContract
  ): Promise<{ id: string; number: number }> {
    const from = contract.nextInvoiceDate;
    const next = addJalaliMonths(from, MONTHS_IN_PERIOD[contract.period]);
    const to = addDaysToDate(next, -1);
    const invoice = await this.invoices.createDraftInvoice({
      contactId: contract.contactId,
      serviceContactId: contract.serviceContactId,
      dueDate: addDaysToDate(todayDateOnly(), CONTRACT_DUE_DAYS),
      notes: FINANCE_MESSAGES.CONTRACT_NOTE(
        contract.title,
        jalali(from),
        jalali(to)
      ),
      isIssued: contract.isAutoIssue,
      lines: contract.lines.map(line => ({
        productId: line.productId,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        discountAmount: line.discountAmount,
        taxRate: line.taxRate ?? undefined,
      })),
    });
    contract.nextInvoiceDate = next;
    contract.invoiceCount += 1;
    contract.lastInvoiceId = invoice.id;
    await this.contracts.save(contract);
    if (contract.isAutoIssue && contract.isSendPayLink) {
      await this.payLinks
        .create({ invoiceId: invoice.id, isSendSms: true })
        .catch((error: unknown) =>
          this.logger.warn(
            `Pay link for contract ${contract.id} not sent: ${error instanceof Error ? error.message : String(error)}`
          )
        );
    }
    return invoice;
  }

  private async closeIfEnded(contract: RecurringContract): Promise<void> {
    if (contract.endDate && contract.nextInvoiceDate > contract.endDate) {
      contract.status = ContractStatus.ENDED;
      await this.contracts.save(contract);
    }
  }
}
