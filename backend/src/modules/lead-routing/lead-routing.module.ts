import { CampaignModule } from '@modules/campaign';
import { IdentityModule } from '@modules/identity';
import { LeadModule } from '@modules/lead';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  LeadRoutingMember,
  LeadRoutingRule,
  LeadRoutingSettings,
  LeadScoreRule,
} from './domain/entity';
import {
  LEAD_ROUTING_MEMBER_REPOSITORY_TOKEN,
  LEAD_ROUTING_RULE_REPOSITORY_TOKEN,
  LEAD_ROUTING_SETTINGS_REPOSITORY_TOKEN,
  LEAD_SCORE_RULE_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  LeadRoutingMemberRepository,
  LeadRoutingRuleRepository,
  LeadRoutingSettingsRepository,
  LeadScoreRuleRepository,
} from './infra/repository';
import { LeadRoutingController } from './presentation/controller';
import { LeadRoutingJob } from './presentation/job';
import {
  LeadRouterService,
  LeadRoutingJobService,
  LeadRoutingListener,
  RoutingMemberService,
  RoutingRuleService,
  RoutingSettingsService,
  ScoreRuleService,
} from './use-case/service';

/**
 * Marketing add-on: automatic lead routing (03.02–03.07), scoring (04.08)
 * and reactivation of lost leads (04.12).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      LeadRoutingMember,
      LeadRoutingRule,
      LeadRoutingSettings,
      LeadScoreRule,
    ]),
    CampaignModule,
    IdentityModule,
    LeadModule,
    TenantModule,
  ],
  controllers: [LeadRoutingController],
  providers: [
    RoutingSettingsService,
    RoutingMemberService,
    RoutingRuleService,
    ScoreRuleService,
    LeadRouterService,
    LeadRoutingListener,
    LeadRoutingJobService,
    LeadRoutingJob,
    LeadRoutingMemberRepository,
    LeadRoutingRuleRepository,
    LeadRoutingSettingsRepository,
    LeadScoreRuleRepository,
    {
      provide: LEAD_ROUTING_MEMBER_REPOSITORY_TOKEN,
      useExisting: LeadRoutingMemberRepository,
    },
    {
      provide: LEAD_ROUTING_RULE_REPOSITORY_TOKEN,
      useExisting: LeadRoutingRuleRepository,
    },
    {
      provide: LEAD_ROUTING_SETTINGS_REPOSITORY_TOKEN,
      useExisting: LeadRoutingSettingsRepository,
    },
    {
      provide: LEAD_SCORE_RULE_REPOSITORY_TOKEN,
      useExisting: LeadScoreRuleRepository,
    },
  ],
})
export class LeadRoutingModule {}
