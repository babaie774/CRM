import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1797232239933 implements MigrationInterface {
  name = 'InitialSchema1797232239933';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "audit_log" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid, "actor_user_id" uuid, "entity_type" character varying(40) NOT NULL, "entity_id" uuid, "action" character varying(20) NOT NULL, "field_name" character varying(60), "old_value" text, "new_value" text, "ip_address" character varying(64), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_07fefa57f7f5ab8fc3f52b3ed0b" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_audit_log_tenant_entity" ON "audit_log" ("tenant_id", "entity_type", "entity_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "tenant" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(120) NOT NULL, "slug" character varying(40) NOT NULL, "packages" text array NOT NULL DEFAULT '{core}', "status" character varying(20) NOT NULL DEFAULT 'active', "max_users" integer NOT NULL DEFAULT '5', "contact_phone" character varying(20), "subscription_ends_at" date, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_abfd243f7bd832e806d19c5a919" UNIQUE ("slug"), CONSTRAINT "PK_da8c6efd67bb301e810e56ac139" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "task" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(200) NOT NULL, "description" text, "due_at" TIMESTAMP WITH TIME ZONE NOT NULL, "remind_at" TIMESTAMP WITH TIME ZONE, "reminder_sent_at" TIMESTAMP WITH TIME ZONE, "priority" character varying(10) NOT NULL DEFAULT 'normal', "status" character varying(12) NOT NULL DEFAULT 'open', "assignee_user_id" uuid NOT NULL, "created_by_user_id" uuid NOT NULL, "contact_id" uuid, "related_type" character varying(30), "related_id" uuid, "recurrence" character varying(10) NOT NULL DEFAULT 'none', "series_id" uuid, "completed_at" TIMESTAMP WITH TIME ZONE, "result_note" text, "escalated_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_fb213f79ee45060ba925ecd576e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_task_remind" ON "task" ("remind_at") WHERE reminder_sent_at IS NULL AND deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_task_tenant_related" ON "task" ("tenant_id", "related_type", "related_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_task_tenant_contact" ON "task" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_task_tenant_assignee_due" ON "task" ("tenant_id", "assignee_user_id", "status", "due_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "notification" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "title" character varying(160) NOT NULL, "body" character varying(500), "link" character varying(200), "read_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_705b6c7cdf9b2c2ff7ac7872cb7" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_notification_tenant_user" ON "notification" ("tenant_id", "user_id", "read_at", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "payment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "direction" character varying(10) NOT NULL, "amount" bigint NOT NULL, "method" character varying(12) NOT NULL, "paid_at" TIMESTAMP WITH TIME ZONE NOT NULL, "reference" character varying(80), "note" character varying(500), "allocated_amount" bigint NOT NULL DEFAULT '0', "owner_user_id" uuid NOT NULL, CONSTRAINT "PK_fcaec7df5adf9cac408c686b2ab" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_payment_tenant_contact" ON "payment" ("tenant_id", "contact_id", "paid_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "payment_allocation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "payment_id" uuid NOT NULL, "invoice_id" uuid NOT NULL, "amount" bigint NOT NULL, CONSTRAINT "PK_c33ff68d0655802841f39d2bbdc" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_payment_allocation_tenant_payment" ON "payment_allocation" ("tenant_id", "payment_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_payment_allocation_tenant_invoice" ON "payment_allocation" ("tenant_id", "invoice_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "invoice" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "kind" character varying(10) NOT NULL, "number" integer NOT NULL, "status" character varying(20) NOT NULL, "contact_id" uuid NOT NULL, "service_contact_id" uuid, "issue_date" date NOT NULL, "due_date" date, "valid_until" date, "version" smallint NOT NULL DEFAULT '1', "previous_version_id" uuid, "source_quote_id" uuid, "subtotal" bigint NOT NULL DEFAULT '0', "discount_total" bigint NOT NULL DEFAULT '0', "tax_total" bigint NOT NULL DEFAULT '0', "total" bigint NOT NULL DEFAULT '0', "paid_total" bigint NOT NULL DEFAULT '0', "notes" text, "cancel_reason" character varying(300), "owner_user_id" uuid NOT NULL, "issued_at" TIMESTAMP WITH TIME ZONE, "cancelled_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_15d25c200d9bcd8a33f698daf18" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_invoice_tenant_status" ON "invoice" ("tenant_id", "kind", "status", "due_date") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_invoice_tenant_contact" ON "invoice" ("tenant_id", "contact_id", "issue_date") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_invoice_tenant_kind_number" ON "invoice" ("tenant_id", "kind", "number") `
    );
    await queryRunner.query(
      `CREATE TABLE "invoice_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "invoice_id" uuid NOT NULL, "product_id" uuid, "description" character varying(300) NOT NULL, "unit" character varying(30), "quantity" numeric(12,3) NOT NULL, "unit_price" bigint NOT NULL, "discount_amount" bigint NOT NULL DEFAULT '0', "tax_rate" smallint NOT NULL DEFAULT '0', "tax_amount" bigint NOT NULL DEFAULT '0', "line_total" bigint NOT NULL, "position" smallint NOT NULL, CONSTRAINT "PK_621317346abdf61295516f3cb76" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_invoice_item_tenant_invoice" ON "invoice_item" ("tenant_id", "invoice_id", "position") `
    );
    await queryRunner.query(
      `CREATE TABLE "installment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "invoice_id" uuid NOT NULL, "due_date" date NOT NULL, "amount" bigint NOT NULL, "paid_amount" bigint NOT NULL DEFAULT '0', "reminder_sent_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_c79b5b68e8b6293a0210ce7dbda" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_installment_due" ON "installment" ("due_date") WHERE reminder_sent_at IS NULL AND deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_installment_tenant_invoice" ON "installment" ("tenant_id", "invoice_id", "due_date") `
    );
    await queryRunner.query(
      `CREATE TABLE "document_sequence" ("tenant_id" uuid NOT NULL, "kind" character varying(20) NOT NULL, "last_number" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_9193068a4a0ca9e36f8de20f905" PRIMARY KEY ("tenant_id", "kind"))`
    );
    await queryRunner.query(
      `CREATE TABLE "app_user" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "full_name" character varying(120) NOT NULL, "phone" character varying(20) NOT NULL, "email" character varying(160), "password_hash" character varying(255) NOT NULL, "role" character varying(20) NOT NULL, "team_id" uuid, "is_active" boolean NOT NULL DEFAULT true, "last_login_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_22a5c4a3d9b2fb8e4e73fc4ada1" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_app_user_tenant_team" ON "app_user" ("tenant_id", "team_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_app_user_tenant_phone" ON "app_user" ("tenant_id", "phone") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "team" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "leader_user_id" uuid, CONSTRAINT "PK_f57d8293406df4af348402e4b74" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_team_tenant_name" ON "team" ("tenant_id", "name") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "platform_staff" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "full_name" character varying(120) NOT NULL, "phone" character varying(20) NOT NULL, "password_hash" character varying(255) NOT NULL, "role" character varying(20) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "last_login_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_ff58248bf44a57912dc66b5e1ef" UNIQUE ("phone"), CONSTRAINT "PK_fcd435fd840e916ca918db31e2d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "auth_session" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "subject_id" uuid NOT NULL, "tenant_id" uuid, "refresh_token_hash" character varying(64) NOT NULL, "user_agent" character varying(255), "ip_address" character varying(64), "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "revoked_at" TIMESTAMP WITH TIME ZONE, "last_used_at" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_19354ed146424a728c1112a8cbf" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_auth_session_subject" ON "auth_session" ("subject_id", "revoked_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "pipeline" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "sort_order" integer NOT NULL DEFAULT '0', "is_default" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_df8aedd50509192d995535d68cd" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_pipeline_tenant_order" ON "pipeline" ("tenant_id", "sort_order") `
    );
    await queryRunner.query(
      `CREATE TABLE "pipeline_stage" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "pipeline_id" uuid NOT NULL, "name" character varying(60) NOT NULL, "sort_order" integer NOT NULL DEFAULT '0', "probability" smallint NOT NULL DEFAULT '0', "stale_days" smallint, "required_fields" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "PK_1d98a4c60c2cf5e2bc816a3e54d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_pipeline_stage_tenant_pipeline" ON "pipeline_stage" ("tenant_id", "pipeline_id", "sort_order") `
    );
    await queryRunner.query(
      `CREATE TABLE "deal" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(160) NOT NULL, "pipeline_id" uuid NOT NULL, "stage_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "value" bigint, "probability" smallint, "expected_close_date" date, "status" character varying(10) NOT NULL DEFAULT 'open', "lost_reason" character varying(300), "closed_at" TIMESTAMP WITH TIME ZONE, "stage_entered_at" TIMESTAMP WITH TIME ZONE NOT NULL, "last_activity_at" TIMESTAMP WITH TIME ZONE NOT NULL, "competitors" jsonb NOT NULL DEFAULT '[]', "notes" text, "owner_user_id" uuid NOT NULL, CONSTRAINT "PK_9ce1c24acace60f6d7dc7a7189e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deal_tenant_owner" ON "deal" ("tenant_id", "owner_user_id", "status") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deal_tenant_contact" ON "deal" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deal_tenant_stage" ON "deal" ("tenant_id", "stage_id", "status") `
    );
    await queryRunner.query(
      `CREATE TABLE "deal_history" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "deal_id" uuid NOT NULL, "action" character varying(12) NOT NULL, "from_stage_id" uuid, "to_stage_id" uuid, "seconds_in_stage" integer, "reason" character varying(300), "actor_user_id" uuid NOT NULL, CONSTRAINT "PK_c32b082d69d927fd7abe9152d02" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deal_history_tenant_deal" ON "deal_history" ("tenant_id", "deal_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "contact_relation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "related_contact_id" uuid NOT NULL, "relation_type" character varying(40) NOT NULL, CONSTRAINT "PK_4209c9c53b422291c329057da43" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_contact_relation_tenant_contact" ON "contact_relation" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "product" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(160) NOT NULL, "sku" character varying(60), "category" character varying(60), "unit" character varying(30), "unit_price" bigint NOT NULL DEFAULT '0', "tax_rate" smallint NOT NULL DEFAULT '0', "description" text, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_bebc9158e480b949565b4dc7a82" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_product_tenant_sku" ON "product" ("tenant_id", "sku") WHERE sku IS NOT NULL AND deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_product_tenant_name" ON "product" ("tenant_id", "name") `
    );
    await queryRunner.query(
      `CREATE TABLE "contact" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "type" character varying(20) NOT NULL, "name" character varying(160) NOT NULL, "organization_id" uuid, "job_title" character varying(80), "primary_phone" character varying(20), "phones" text array NOT NULL DEFAULT '{}', "emails" text array NOT NULL DEFAULT '{}', "city" character varying(60), "address" character varying(300), "national_id" character varying(20), "birth_date" date, "source" character varying(60), "lifecycle_stage" character varying(20) NOT NULL DEFAULT 'lead', "tags" text array NOT NULL DEFAULT '{}', "owner_user_id" uuid, "description" text, "has_marketing_consent" boolean NOT NULL DEFAULT false, "is_do_not_contact" boolean NOT NULL DEFAULT false, "last_activity_at" TIMESTAMP WITH TIME ZONE, "merged_into_id" uuid, CONSTRAINT "PK_2cbbe00f59ab6b3bb5b8d19f989" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_contact_tenant_stage" ON "contact" ("tenant_id", "lifecycle_stage", "created_at") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_contact_tenant_org" ON "contact" ("tenant_id", "organization_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_contact_tenant_owner" ON "contact" ("tenant_id", "owner_user_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_contact_tenant_primary_phone" ON "contact" ("tenant_id", "primary_phone") `
    );
    await queryRunner.query(
      `CREATE TABLE "activity" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "type" character varying(20) NOT NULL, "direction" character varying(20), "subject" character varying(160), "body" text, "outcome" character varying(60), "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL, "duration_minutes" integer, "contact_id" uuid, "related_type" character varying(30), "related_id" uuid, "owner_user_id" uuid NOT NULL, CONSTRAINT "PK_24625a1d6b1b089c8ae206fe467" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_activity_tenant_related" ON "activity" ("tenant_id", "related_type", "related_id", "occurred_at") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_activity_tenant_contact" ON "activity" ("tenant_id", "contact_id", "occurred_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."idx_activity_tenant_contact"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_activity_tenant_related"`
    );
    await queryRunner.query(`DROP TABLE "activity"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_contact_tenant_primary_phone"`
    );
    await queryRunner.query(`DROP INDEX "public"."idx_contact_tenant_owner"`);
    await queryRunner.query(`DROP INDEX "public"."idx_contact_tenant_org"`);
    await queryRunner.query(`DROP INDEX "public"."idx_contact_tenant_stage"`);
    await queryRunner.query(`DROP TABLE "contact"`);
    await queryRunner.query(`DROP INDEX "public"."idx_product_tenant_name"`);
    await queryRunner.query(`DROP INDEX "public"."uq_product_tenant_sku"`);
    await queryRunner.query(`DROP TABLE "product"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_contact_relation_tenant_contact"`
    );
    await queryRunner.query(`DROP TABLE "contact_relation"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_deal_history_tenant_deal"`
    );
    await queryRunner.query(`DROP TABLE "deal_history"`);
    await queryRunner.query(`DROP INDEX "public"."idx_deal_tenant_stage"`);
    await queryRunner.query(`DROP INDEX "public"."idx_deal_tenant_contact"`);
    await queryRunner.query(`DROP INDEX "public"."idx_deal_tenant_owner"`);
    await queryRunner.query(`DROP TABLE "deal"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_pipeline_stage_tenant_pipeline"`
    );
    await queryRunner.query(`DROP TABLE "pipeline_stage"`);
    await queryRunner.query(`DROP INDEX "public"."idx_pipeline_tenant_order"`);
    await queryRunner.query(`DROP TABLE "pipeline"`);
    await queryRunner.query(`DROP INDEX "public"."idx_auth_session_subject"`);
    await queryRunner.query(`DROP TABLE "auth_session"`);
    await queryRunner.query(`DROP TABLE "platform_staff"`);
    await queryRunner.query(`DROP INDEX "public"."uq_team_tenant_name"`);
    await queryRunner.query(`DROP TABLE "team"`);
    await queryRunner.query(`DROP INDEX "public"."uq_app_user_tenant_phone"`);
    await queryRunner.query(`DROP INDEX "public"."idx_app_user_tenant_team"`);
    await queryRunner.query(`DROP TABLE "app_user"`);
    await queryRunner.query(`DROP TABLE "document_sequence"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_installment_tenant_invoice"`
    );
    await queryRunner.query(`DROP INDEX "public"."idx_installment_due"`);
    await queryRunner.query(`DROP TABLE "installment"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_invoice_item_tenant_invoice"`
    );
    await queryRunner.query(`DROP TABLE "invoice_item"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_invoice_tenant_kind_number"`
    );
    await queryRunner.query(`DROP INDEX "public"."idx_invoice_tenant_contact"`);
    await queryRunner.query(`DROP INDEX "public"."idx_invoice_tenant_status"`);
    await queryRunner.query(`DROP TABLE "invoice"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_payment_allocation_tenant_invoice"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_payment_allocation_tenant_payment"`
    );
    await queryRunner.query(`DROP TABLE "payment_allocation"`);
    await queryRunner.query(`DROP INDEX "public"."idx_payment_tenant_contact"`);
    await queryRunner.query(`DROP TABLE "payment"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_notification_tenant_user"`
    );
    await queryRunner.query(`DROP TABLE "notification"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_task_tenant_assignee_due"`
    );
    await queryRunner.query(`DROP INDEX "public"."idx_task_tenant_contact"`);
    await queryRunner.query(`DROP INDEX "public"."idx_task_tenant_related"`);
    await queryRunner.query(`DROP INDEX "public"."idx_task_remind"`);
    await queryRunner.query(`DROP TABLE "task"`);
    await queryRunner.query(`DROP TABLE "tenant"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_audit_log_tenant_entity"`
    );
    await queryRunner.query(`DROP TABLE "audit_log"`);
  }
}
