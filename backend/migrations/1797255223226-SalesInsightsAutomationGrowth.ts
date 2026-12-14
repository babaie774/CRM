import { MigrationInterface, QueryRunner } from 'typeorm';

export class SalesInsightsAutomationGrowth1797255223226 implements MigrationInterface {
  name = 'SalesInsightsAutomationGrowth1797255223226';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "sales_target" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid, "starts_on" date NOT NULL, "ends_on" date NOT NULL, "won_amount" bigint, "won_deals" integer, "converted_leads" integer, CONSTRAINT "PK_9a31fb5396fb1c3b440a4c850b1" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sales_target_tenant_start" ON "sales_target" ("tenant_id", "starts_on") `
    );
    await queryRunner.query(
      `CREATE TABLE "sales_growth_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "approval_percent" integer, "approval_amount" bigint, "owner_percent" numeric(5,2) NOT NULL DEFAULT '0', "assist_percent" numeric(5,2) NOT NULL DEFAULT '0', "referrer_percent" numeric(5,2) NOT NULL DEFAULT '0', "rials_per_point" bigint, "loyalty_tiers" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "PK_aaa4176315baf8d1ee55834c7ba" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_sales_growth_settings_tenant" ON "sales_growth_settings" ("tenant_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "loyalty_entry" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "points" integer NOT NULL, "reason" character varying(10) NOT NULL, "payment_id" uuid, "note" character varying(300), "created_by_user_id" uuid, CONSTRAINT "PK_c621f3c071151be7f8f99a1bb35" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_loyalty_entry_payment" ON "loyalty_entry" ("tenant_id", "payment_id", "reason") WHERE "payment_id" IS NOT NULL AND "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_loyalty_entry_contact" ON "loyalty_entry" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "discount_redemption" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "code_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "invoice_id" uuid, "amount" bigint NOT NULL, "discount" bigint NOT NULL, "redeemed_by_user_id" uuid NOT NULL, CONSTRAINT "PK_eeffa4c6bf33467b541a03baf39" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_discount_redemption_code" ON "discount_redemption" ("tenant_id", "code_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "discount_code" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "code" character varying(30) NOT NULL, "name" character varying(80) NOT NULL, "kind" character varying(10) NOT NULL, "value" bigint NOT NULL, "starts_on" date, "ends_on" date, "max_uses" integer, "used_count" integer NOT NULL DEFAULT '0', "min_amount" bigint, "contact_ids" uuid array NOT NULL DEFAULT '{}', "status" character varying(10) NOT NULL, "created_by_user_id" uuid NOT NULL, "decided_by_user_id" uuid, CONSTRAINT "PK_5119d6f26e6b4c536fd3c67a37d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_discount_code_tenant_code" ON "discount_code" ("tenant_id", "code") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "commission_entry" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "deal_id" uuid NOT NULL, "deal_title" character varying(200) NOT NULL, "role" character varying(10) NOT NULL, "user_id" uuid, "referrer_name" character varying(80), "percent" numeric(5,2) NOT NULL, "base_amount" bigint NOT NULL, "amount" bigint NOT NULL, "status" character varying(10) NOT NULL, "paid_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_751d30b4bba04cd95e629ddf79d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_commission_entry_deal_owner" ON "commission_entry" ("tenant_id", "deal_id") WHERE "role" = 'owner' AND "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_commission_entry_tenant_status" ON "commission_entry" ("tenant_id", "status") `
    );
    await queryRunner.query(
      `CREATE TABLE "sequence_enrollment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "sequence_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "owner_user_id" uuid, "related_type" character varying(30), "related_id" uuid, "step_index" integer NOT NULL DEFAULT '0', "next_run_at" TIMESTAMP WITH TIME ZONE, "status" character varying(10) NOT NULL DEFAULT 'active', "stop_reason" character varying(16), CONSTRAINT "PK_a84e611936b2c10a6b5e8a7dac6" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sequence_enrollment_contact" ON "sequence_enrollment" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sequence_enrollment_due" ON "sequence_enrollment" ("status", "next_run_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_sequence_enrollment_active" ON "sequence_enrollment" ("tenant_id", "sequence_id", "contact_id") WHERE "status" = 'active' AND "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "marketing_workflow" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "entity_type" character varying(12) NOT NULL, "event" character varying(10) NOT NULL, "watch_field" character varying(40), "conditions" jsonb NOT NULL DEFAULT '[]', "actions" jsonb NOT NULL DEFAULT '[]', "else_actions" jsonb NOT NULL DEFAULT '[]', "delay_minutes" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT false, "run_count" integer NOT NULL DEFAULT '0', "last_run_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_9f7a6a6df28ebfa6ad91b910e0e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_marketing_workflow_trigger" ON "marketing_workflow" ("tenant_id", "entity_type", "event") `
    );
    await queryRunner.query(
      `CREATE TABLE "follow_up_sequence" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "steps" jsonb NOT NULL DEFAULT '[]', "stop_on_reply" boolean NOT NULL DEFAULT true, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_6ca63db35a6131687da7dd60474" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_follow_up_sequence_tenant" ON "follow_up_sequence" ("tenant_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "contact_segment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "conditions" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "PK_f9240c8f61448f3e5c877b36345" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_contact_segment_tenant" ON "contact_segment" ("tenant_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "campaign_message" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "campaign_id" uuid, "segment_id" uuid NOT NULL, "template_id" uuid NOT NULL, "variant_template_id" uuid, "variant_percent" smallint NOT NULL DEFAULT '0', "scheduled_at" TIMESTAMP WITH TIME ZONE NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'scheduled', "sent_at" TIMESTAMP WITH TIME ZONE, "created_by_user_id" uuid NOT NULL, CONSTRAINT "PK_e3142a140a5372c8fb2cf961bf4" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_campaign_message_tenant" ON "campaign_message" ("tenant_id", "scheduled_at") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_campaign_message_due" ON "campaign_message" ("status", "scheduled_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "campaign_message_recipient" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "message_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "variant" character varying(1) NOT NULL, "is_sent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_86f3651aeafaf907fbe7dc12c2a" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_campaign_message_recipient" ON "campaign_message_recipient" ("message_id", "contact_id") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."uq_campaign_message_recipient"`
    );
    await queryRunner.query(`DROP TABLE "campaign_message_recipient"`);
    await queryRunner.query(`DROP INDEX "public"."idx_campaign_message_due"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_campaign_message_tenant"`
    );
    await queryRunner.query(`DROP TABLE "campaign_message"`);
    await queryRunner.query(`DROP INDEX "public"."idx_contact_segment_tenant"`);
    await queryRunner.query(`DROP TABLE "contact_segment"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_follow_up_sequence_tenant"`
    );
    await queryRunner.query(`DROP TABLE "follow_up_sequence"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_marketing_workflow_trigger"`
    );
    await queryRunner.query(`DROP TABLE "marketing_workflow"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_sequence_enrollment_active"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_sequence_enrollment_due"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_sequence_enrollment_contact"`
    );
    await queryRunner.query(`DROP TABLE "sequence_enrollment"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_commission_entry_tenant_status"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."uq_commission_entry_deal_owner"`
    );
    await queryRunner.query(`DROP TABLE "commission_entry"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_discount_code_tenant_code"`
    );
    await queryRunner.query(`DROP TABLE "discount_code"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_discount_redemption_code"`
    );
    await queryRunner.query(`DROP TABLE "discount_redemption"`);
    await queryRunner.query(`DROP INDEX "public"."idx_loyalty_entry_contact"`);
    await queryRunner.query(`DROP INDEX "public"."uq_loyalty_entry_payment"`);
    await queryRunner.query(`DROP TABLE "loyalty_entry"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_sales_growth_settings_tenant"`
    );
    await queryRunner.query(`DROP TABLE "sales_growth_settings"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_sales_target_tenant_start"`
    );
    await queryRunner.query(`DROP TABLE "sales_target"`);
  }
}
