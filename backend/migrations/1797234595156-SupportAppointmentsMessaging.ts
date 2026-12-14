import { MigrationInterface, QueryRunner } from 'typeorm';

export class SupportAppointmentsMessaging1797234595156 implements MigrationInterface {
  name = 'SupportAppointmentsMessaging1797234595156';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "ticket_message" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "ticket_id" uuid NOT NULL, "body" text NOT NULL, "is_internal" boolean NOT NULL DEFAULT false, "author_user_id" uuid, CONSTRAINT "PK_7d7c7fbe3303c18b7dbd6f1ce19" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_ticket_message_ticket" ON "ticket_message" ("tenant_id", "ticket_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "ticket" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "number" integer NOT NULL, "subject" character varying(200) NOT NULL, "description" text, "status" character varying(20) NOT NULL DEFAULT 'open', "priority" character varying(10) NOT NULL DEFAULT 'normal', "channel" character varying(12) NOT NULL DEFAULT 'phone', "category_id" uuid, "contact_id" uuid, "assignee_user_id" uuid, "created_by_user_id" uuid NOT NULL, "first_response_due_at" TIMESTAMP WITH TIME ZONE NOT NULL, "resolve_due_at" TIMESTAMP WITH TIME ZONE NOT NULL, "first_responded_at" TIMESTAMP WITH TIME ZONE, "resolved_at" TIMESTAMP WITH TIME ZONE, "closed_at" TIMESTAMP WITH TIME ZONE, "escalation_level" integer NOT NULL DEFAULT '0', "breach_alerted_at" TIMESTAMP WITH TIME ZONE, "satisfaction_score" smallint, "satisfaction_comment" text, "dissatisfaction_reason" character varying(300), CONSTRAINT "PK_d9a0835407701eb86f874474b7c" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_ticket_tenant_contact" ON "ticket" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_ticket_tenant_assignee" ON "ticket" ("tenant_id", "assignee_user_id", "status") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_ticket_tenant_status" ON "ticket" ("tenant_id", "status", "resolve_due_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_ticket_tenant_number" ON "ticket" ("tenant_id", "number") `
    );
    await queryRunner.query(
      `CREATE TABLE "ticket_category" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "response_hours" integer NOT NULL, "resolve_hours" integer NOT NULL, "default_assignee_user_id" uuid, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_41d5bc6539e69677fb5f54fd80d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_ticket_category_tenant_name" ON "ticket_category" ("tenant_id", "name") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "message_template" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "channel" character varying(10) NOT NULL, "subject" character varying(200), "body" text NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_616800da109c721fb4dd2019a9b" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_message_template_tenant_name" ON "message_template" ("tenant_id", "name") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "message_log" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "channel" character varying(10) NOT NULL, "recipient" character varying(160) NOT NULL, "subject" character varying(200), "body" text NOT NULL, "status" character varying(10) NOT NULL, "provider_message_id" character varying(80), "error" character varying(300), "template_id" uuid, "contact_id" uuid, "sent_by_user_id" uuid, "related_type" character varying(30), "related_id" uuid, CONSTRAINT "PK_f89fb3fddab953711137ce8b62c" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_message_log_tenant_related" ON "message_log" ("tenant_id", "related_type", "related_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_message_log_tenant_contact" ON "message_log" ("tenant_id", "contact_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "appointment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(200) NOT NULL, "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "ends_at" TIMESTAMP WITH TIME ZONE NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'booked', "provider_user_id" uuid NOT NULL, "contact_id" uuid, "location" character varying(200), "note" text, "created_by_user_id" uuid NOT NULL, "reminder_minutes" integer, "remind_at" TIMESTAMP WITH TIME ZONE, "reminder_sent_at" TIMESTAMP WITH TIME ZONE, "attendance_marked_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_e8be1a53027415e709ce8a2db74" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_appointment_remind" ON "appointment" ("remind_at") WHERE reminder_sent_at IS NULL AND deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_appointment_tenant_contact" ON "appointment" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_appointment_tenant_provider_time" ON "appointment" ("tenant_id", "provider_user_id", "starts_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."idx_appointment_tenant_provider_time"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_appointment_tenant_contact"`
    );
    await queryRunner.query(`DROP INDEX "public"."idx_appointment_remind"`);
    await queryRunner.query(`DROP TABLE "appointment"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_message_log_tenant_contact"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_message_log_tenant_related"`
    );
    await queryRunner.query(`DROP TABLE "message_log"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_message_template_tenant_name"`
    );
    await queryRunner.query(`DROP TABLE "message_template"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_ticket_category_tenant_name"`
    );
    await queryRunner.query(`DROP TABLE "ticket_category"`);
    await queryRunner.query(`DROP INDEX "public"."uq_ticket_tenant_number"`);
    await queryRunner.query(`DROP INDEX "public"."idx_ticket_tenant_status"`);
    await queryRunner.query(`DROP INDEX "public"."idx_ticket_tenant_assignee"`);
    await queryRunner.query(`DROP INDEX "public"."idx_ticket_tenant_contact"`);
    await queryRunner.query(`DROP TABLE "ticket"`);
    await queryRunner.query(`DROP INDEX "public"."idx_ticket_message_ticket"`);
    await queryRunner.query(`DROP TABLE "ticket_message"`);
  }
}
