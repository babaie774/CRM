import { MigrationInterface, QueryRunner } from 'typeorm';

export class PublicApiSupportMonitoring1797292749238 implements MigrationInterface {
  name = 'PublicApiSupportMonitoring1797292749238';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "idempotency_record" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "key" character varying(80) NOT NULL, "method" character varying(10) NOT NULL, "path" character varying(300) NOT NULL, "body" jsonb, CONSTRAINT "PK_0dc165e218120167e4a55dcc8d4" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_idempotency_record_created" ON "idempotency_record" ("created_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_idempotency_record" ON "idempotency_record" ("tenant_id", "user_id", "key") `
    );
    await queryRunner.query(
      `CREATE TABLE "support_thread" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "user_name" character varying(120), "subject" character varying(120) NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'open', "last_message_at" TIMESTAMP WITH TIME ZONE NOT NULL, "is_unread_by_customer" boolean NOT NULL DEFAULT false, "is_unread_by_vendor" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_c4b5643e7b40273c688b3f7aa53" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_support_thread_status" ON "support_thread" ("status", "last_message_at") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_support_thread_user" ON "support_thread" ("tenant_id", "user_id", "last_message_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "support_message" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "thread_id" uuid NOT NULL, "side" character varying(10) NOT NULL, "author_user_id" uuid NOT NULL, "body" text NOT NULL, "page_path" character varying(300), "app_version" character varying(40), CONSTRAINT "PK_ffc800a254f6e98e97d90fcefa8" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_support_message_thread" ON "support_message" ("thread_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "service_alert" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "service" character varying(20) NOT NULL, "alerted_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_4185abc198a7e989050db61dad0" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_service_alert" ON "service_alert" ("tenant_id", "service") `
    );
    await queryRunner.query(
      `CREATE TABLE "error_event" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fingerprint" character varying(40) NOT NULL, "source" character varying(10) NOT NULL, "message" character varying(500) NOT NULL, "stack" text, "method" character varying(10) NOT NULL, "route" character varying(300) NOT NULL, "app_version" character varying(40), "count" integer NOT NULL DEFAULT '1', "first_seen_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "last_seen_at" TIMESTAMP WITH TIME ZONE NOT NULL, "alerted_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_c2e5dc904a1e06d26e1538544ed" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_error_event_fingerprint" ON "error_event" ("fingerprint") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_error_event_last_seen" ON "error_event" ("last_seen_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "tenant_usage_day" ("tenant_id" uuid NOT NULL, "day" date NOT NULL, "user_id" uuid NOT NULL, "section" character varying(40) NOT NULL, "requests" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_1b7ec55836a461d373c9197da43" PRIMARY KEY ("tenant_id", "day", "user_id", "section"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tenant_usage_day_day" ON "tenant_usage_day" ("tenant_id", "day") `
    );
    await queryRunner.query(
      `CREATE TABLE "success_owner" ("tenant_id" uuid NOT NULL, "owner_user_id" uuid NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_4971a76a4c07c0f1a3a958641dc" PRIMARY KEY ("tenant_id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "success_follow_up" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "reason" character varying(20) NOT NULL, "active_users" integer NOT NULL, "previous_active_users" integer NOT NULL, "owner_user_id" uuid, "status" character varying(8) NOT NULL DEFAULT 'open', "note" character varying(500), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "done_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_cb6996eaed08e7d95cb420e5671" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_success_follow_up_tenant" ON "success_follow_up" ("tenant_id", "status") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_success_follow_up_status" ON "success_follow_up" ("status", "created_at") `
    );
    await queryRunner.query(`ALTER TABLE "api_key" ADD "sections" text array`);
    await queryRunner.query(
      `ALTER TABLE "api_key" ADD "is_test" boolean NOT NULL DEFAULT false`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "api_key" DROP COLUMN "is_test"`);
    await queryRunner.query(`ALTER TABLE "api_key" DROP COLUMN "sections"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_success_follow_up_status"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_success_follow_up_tenant"`
    );
    await queryRunner.query(`DROP TABLE "success_follow_up"`);
    await queryRunner.query(`DROP TABLE "success_owner"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tenant_usage_day_day"`);
    await queryRunner.query(`DROP TABLE "tenant_usage_day"`);
    await queryRunner.query(`DROP INDEX "public"."idx_error_event_last_seen"`);
    await queryRunner.query(`DROP INDEX "public"."uq_error_event_fingerprint"`);
    await queryRunner.query(`DROP TABLE "error_event"`);
    await queryRunner.query(`DROP INDEX "public"."uq_service_alert"`);
    await queryRunner.query(`DROP TABLE "service_alert"`);
    await queryRunner.query(`DROP INDEX "public"."idx_support_message_thread"`);
    await queryRunner.query(`DROP TABLE "support_message"`);
    await queryRunner.query(`DROP INDEX "public"."idx_support_thread_user"`);
    await queryRunner.query(`DROP INDEX "public"."idx_support_thread_status"`);
    await queryRunner.query(`DROP TABLE "support_thread"`);
    await queryRunner.query(`DROP INDEX "public"."uq_idempotency_record"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_idempotency_record_created"`
    );
    await queryRunner.query(`DROP TABLE "idempotency_record"`);
  }
}
