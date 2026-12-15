import { IdentityModule } from '@modules/identity';
import { TaskModule } from '@modules/task';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AiInsight, AiSettings } from './domain/entity';
import {
  AI_CONTEXT_READER_TOKEN,
  AI_INSIGHT_REPOSITORY_TOKEN,
  AI_MODEL_PORT,
  AI_SETTINGS_REPOSITORY_TOKEN,
} from './domain/interface';
import { OpenAiCompatibleGateway } from './infra/gateway';
import {
  AiContextReader,
  AiInsightRepository,
  AiSettingsRepository,
} from './infra/repository';
import {
  AiCallController,
  AiInsightController,
  AiSettingsController,
} from './presentation/controller';
import {
  AiCallService,
  AiFollowUpService,
  AiInsightService,
  AiScoreService,
  AiSettingsService,
  AiWritingService,
} from './use-case/service';

/**
 * Marketing add-on: AI tools (section 14). Language-model work goes to the
 * business's own OpenAI-style API; every output keeps its evidence and waits
 * for a person's review. Lead priority and deal risk are plain data scores.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AiSettings, AiInsight]),
    IdentityModule,
    TaskModule,
  ],
  controllers: [AiSettingsController, AiCallController, AiInsightController],
  providers: [
    AiSettingsService,
    AiInsightService,
    AiCallService,
    AiWritingService,
    AiFollowUpService,
    AiScoreService,
    AiSettingsRepository,
    AiInsightRepository,
    AiContextReader,
    OpenAiCompatibleGateway,
    {
      provide: AI_SETTINGS_REPOSITORY_TOKEN,
      useExisting: AiSettingsRepository,
    },
    { provide: AI_INSIGHT_REPOSITORY_TOKEN, useExisting: AiInsightRepository },
    { provide: AI_CONTEXT_READER_TOKEN, useExisting: AiContextReader },
    { provide: AI_MODEL_PORT, useExisting: OpenAiCompatibleGateway },
  ],
})
export class AiAssistModule {}
