import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { LeadModule } from '@modules/lead';
import { TaskModule } from '@modules/task';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  CallAttempt,
  CallBankDnc,
  CallBankRecord,
  CallList,
} from './domain/entity';
import {
  BANK_RECORD_REPOSITORY_TOKEN,
  CALL_LIST_REPOSITORY_TOKEN,
} from './domain/interface';
import { CallListSetupContributor } from './infra/provider';
import { BankRecordRepository, CallListRepository } from './infra/repository';
import {
  CallListController,
  CallQueueController,
} from './presentation/controller';
import {
  CallListService,
  CallQueueService,
  CallResultService,
  HandoverService,
} from './use-case/service';

/**
 * Marketing add-on: the call center data bank. Large raw lists, batches,
 * a shared queue with short holds, result codes with effects, rounds,
 * do-not-call and handover of a leaving user's work (27.x).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      CallList,
      CallBankRecord,
      CallAttempt,
      CallBankDnc,
    ]),
    ContactModule,
    IdentityModule,
    LeadModule,
    TaskModule,
  ],
  controllers: [CallListController, CallQueueController],
  providers: [
    CallListSetupContributor,
    CallListService,
    CallQueueService,
    CallResultService,
    HandoverService,
    CallListRepository,
    BankRecordRepository,
    { provide: CALL_LIST_REPOSITORY_TOKEN, useExisting: CallListRepository },
    {
      provide: BANK_RECORD_REPOSITORY_TOKEN,
      useExisting: BankRecordRepository,
    },
  ],
})
export class CallBankModule {}
