import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Ticket, TicketCategory, TicketMessage } from './domain/entity';
import {
  TICKET_CATEGORY_REPOSITORY_TOKEN,
  TICKET_JOB_REPOSITORY_TOKEN,
  TICKET_MESSAGE_REPOSITORY_TOKEN,
  TICKET_REPOSITORY_TOKEN,
} from './domain/interface';
import { TicketTrashProvider } from './infra/provider';
import {
  TicketCategoryRepository,
  TicketJobRepository,
  TicketMessageRepository,
  TicketRepository,
} from './infra/repository';
import {
  TicketCategoryController,
  TicketController,
} from './presentation/controller';
import { TicketAlertJob } from './presentation/job';
import {
  TicketAlertService,
  TicketCategoryService,
  TicketContactMergeListener,
  TicketSearchProvider,
  TicketService,
} from './use-case/service';

/** Support tickets with SLA (section 20, moved to the core package in v2). */
@Module({
  imports: [
    TypeOrmModule.forFeature([Ticket, TicketCategory, TicketMessage]),
    ContactModule,
    IdentityModule,
    NotificationModule,
  ],
  controllers: [TicketController, TicketCategoryController],
  providers: [
    TicketTrashProvider,
    TicketService,
    TicketCategoryService,
    TicketAlertService,
    TicketAlertJob,
    TicketContactMergeListener,
    TicketSearchProvider,
    TicketRepository,
    TicketCategoryRepository,
    TicketMessageRepository,
    TicketJobRepository,
    { provide: TICKET_REPOSITORY_TOKEN, useExisting: TicketRepository },
    {
      provide: TICKET_CATEGORY_REPOSITORY_TOKEN,
      useExisting: TicketCategoryRepository,
    },
    {
      provide: TICKET_MESSAGE_REPOSITORY_TOKEN,
      useExisting: TicketMessageRepository,
    },
    { provide: TICKET_JOB_REPOSITORY_TOKEN, useExisting: TicketJobRepository },
  ],
})
export class TicketModule {}
