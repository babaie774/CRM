import { MigrationInterface, QueryRunner } from 'typeorm';

export class LeadsCampaignsFormsRouting1797251761369 implements MigrationInterface {
  name = 'LeadsCampaignsFormsRouting1797251761369';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "lead_score_rule" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "field" character varying(20) NOT NULL, "operator" character varying(10) NOT NULL, "value" character varying(100), "points" integer NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_073edf57f1c00db153f35aa6570" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_score_rule_tenant" ON "lead_score_rule" ("tenant_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "lead_routing_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "reclaim_after_hours" integer, "reactivate_after_days" integer, CONSTRAINT "PK_396cf6b4d116b4408186045fc60" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_lead_routing_settings_tenant" ON "lead_routing_settings" ("tenant_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "lead_routing_rule" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "priority" integer NOT NULL DEFAULT '0', "sources" text array NOT NULL DEFAULT '{}', "campaign_ids" uuid array NOT NULL DEFAULT '{}', "cities" text array NOT NULL DEFAULT '{}', "strategy" character varying(16) NOT NULL, "member_user_ids" uuid array NOT NULL DEFAULT '{}', "is_skill_matched" boolean NOT NULL DEFAULT false, "is_city_matched" boolean NOT NULL DEFAULT false, "last_user_id" uuid, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_fd333af09aa1754e0e7d8d278cc" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_routing_rule_tenant" ON "lead_routing_rule" ("tenant_id", "priority") `
    );
    await queryRunner.query(
      `CREATE TABLE "lead_routing_member" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "skills" text array NOT NULL DEFAULT '{}', "cities" text array NOT NULL DEFAULT '{}', "max_active_leads" integer, "is_available" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_9ad410b2030845460b241bc8e48" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_lead_routing_member_user" ON "lead_routing_member" ("tenant_id", "user_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "lead_form" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(120) NOT NULL, "token" character varying(64) NOT NULL, "title" character varying(160) NOT NULL, "description" text, "fields" jsonb NOT NULL, "campaign_id" uuid, "source" character varying(60) NOT NULL, "success_message" text, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_6dd96587fdf3e9d084d1bfa1ba4" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_form_tenant" ON "lead_form" ("tenant_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_lead_form_token" ON "lead_form" ("token") `
    );
    await queryRunner.query(
      `CREATE TABLE "lead_form_submission" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "form_id" uuid NOT NULL, "lead_id" uuid, "status" character varying(10) NOT NULL, "ip_hash" character varying(64) NOT NULL, CONSTRAINT "PK_b3c0a025703ebd845f90fa55864" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_form_submission_ip" ON "lead_form_submission" ("form_id", "ip_hash", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "lead" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "status" character varying(16) NOT NULL DEFAULT 'new', "quality" character varying(12) NOT NULL DEFAULT 'unchecked', "channel" character varying(8) NOT NULL DEFAULT 'manual', "source" character varying(60), "campaign_id" uuid, "utm" jsonb, "referrer_contact_id" uuid, "city" character varying(60), "topic" character varying(60), "need" text, "interest_product_ids" uuid array NOT NULL DEFAULT '{}', "objections" text array NOT NULL DEFAULT '{}', "budget" bigint, "timeframe" character varying(12), "readiness" character varying(12), "manual_score" smallint, "auto_score" smallint NOT NULL DEFAULT '0', "owner_user_id" uuid, "assigned_at" TIMESTAMP WITH TIME ZONE, "first_response_at" TIMESTAMP WITH TIME ZONE, "lost_reason_id" uuid, "lost_note" character varying(300), "closed_at" TIMESTAMP WITH TIME ZONE, "is_returning" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_ca96c1888f7dcfccab72b72fffa" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_tenant_campaign" ON "lead" ("tenant_id", "campaign_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_tenant_contact" ON "lead" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_tenant_owner" ON "lead" ("tenant_id", "owner_user_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_tenant_status" ON "lead" ("tenant_id", "status") `
    );
    await queryRunner.query(
      `CREATE TABLE "lead_lost_reason" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "label" character varying(80) NOT NULL, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_aa3740ccbe17db7c5b90161180d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_lost_reason_tenant" ON "lead_lost_reason" ("tenant_id", "sort_order") `
    );
    await queryRunner.query(
      `CREATE TABLE "lead_history" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "lead_id" uuid NOT NULL, "kind" character varying(12) NOT NULL, "from_value" character varying(60), "to_value" character varying(60), "note" character varying(300), "actor_user_id" uuid, CONSTRAINT "PK_480752a3c0f39333d322658dcab" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_history_tenant_lead" ON "lead_history" ("tenant_id", "lead_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "campaign_cost" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "campaign_id" uuid NOT NULL, "amount" bigint NOT NULL, "spent_on" date NOT NULL, "note" character varying(200), CONSTRAINT "PK_bf8308e75ffc0ad1f4eadd0e468" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_campaign_cost_campaign" ON "campaign_cost" ("tenant_id", "campaign_id", "spent_on") `
    );
    await queryRunner.query(
      `CREATE TABLE "campaign" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(120) NOT NULL, "channel" character varying(16) NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'draft', "starts_on" date, "ends_on" date, "budget" bigint, "target_audience" character varying(500), "utm_campaign" character varying(100), "notes" text, CONSTRAINT "PK_0ce34d26e7f2eb316a3a592cdc4" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_campaign_tenant_utm" ON "campaign" ("tenant_id", "utm_campaign") WHERE "utm_campaign" IS NOT NULL AND "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_campaign_tenant_status" ON "campaign" ("tenant_id", "status") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_campaign_tenant_status"`);
    await queryRunner.query(`DROP INDEX "public"."uq_campaign_tenant_utm"`);
    await queryRunner.query(`DROP TABLE "campaign"`);
    await queryRunner.query(`DROP INDEX "public"."idx_campaign_cost_campaign"`);
    await queryRunner.query(`DROP TABLE "campaign_cost"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_lead_history_tenant_lead"`
    );
    await queryRunner.query(`DROP TABLE "lead_history"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_lead_lost_reason_tenant"`
    );
    await queryRunner.query(`DROP TABLE "lead_lost_reason"`);
    await queryRunner.query(`DROP INDEX "public"."idx_lead_tenant_status"`);
    await queryRunner.query(`DROP INDEX "public"."idx_lead_tenant_owner"`);
    await queryRunner.query(`DROP INDEX "public"."idx_lead_tenant_contact"`);
    await queryRunner.query(`DROP INDEX "public"."idx_lead_tenant_campaign"`);
    await queryRunner.query(`DROP TABLE "lead"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_lead_form_submission_ip"`
    );
    await queryRunner.query(`DROP TABLE "lead_form_submission"`);
    await queryRunner.query(`DROP INDEX "public"."uq_lead_form_token"`);
    await queryRunner.query(`DROP INDEX "public"."idx_lead_form_tenant"`);
    await queryRunner.query(`DROP TABLE "lead_form"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_lead_routing_member_user"`
    );
    await queryRunner.query(`DROP TABLE "lead_routing_member"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_lead_routing_rule_tenant"`
    );
    await queryRunner.query(`DROP TABLE "lead_routing_rule"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_lead_routing_settings_tenant"`
    );
    await queryRunner.query(`DROP TABLE "lead_routing_settings"`);
    await queryRunner.query(`DROP INDEX "public"."idx_lead_score_rule_tenant"`);
    await queryRunner.query(`DROP TABLE "lead_score_rule"`);
  }
}
