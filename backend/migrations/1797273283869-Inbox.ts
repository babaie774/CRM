import { MigrationInterface, QueryRunner } from 'typeorm';

export class Inbox1797273283869 implements MigrationInterface {
  name = 'Inbox1797273283869';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "inbox_channel" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "kind" character varying(20) NOT NULL, "token" character varying(64) NOT NULL, "credentials" jsonb NOT NULL DEFAULT '{}', "is_active" boolean NOT NULL DEFAULT true, "is_bot_enabled" boolean NOT NULL DEFAULT false, "greeting" character varying(300), "bot_questions" jsonb NOT NULL DEFAULT '[]', "handoff_text" character varying(300), "member_ids" uuid array NOT NULL DEFAULT '{}', "next_member_index" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_69c825c4fe81e402650c737e3c9" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_inbox_channel_token" ON "inbox_channel" ("token") `
    );
    await queryRunner.query(
      `CREATE TABLE "conversation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "channel_id" uuid NOT NULL, "external_id" character varying(120) NOT NULL, "visitor_name" character varying(120), "visitor_phone" character varying(20), "contact_id" uuid, "lead_id" uuid, "owner_user_id" uuid, "status" character varying(12) NOT NULL, "bot_step" integer NOT NULL DEFAULT '0', "bot_answers" jsonb NOT NULL DEFAULT '{}', "last_message_at" TIMESTAMP WITH TIME ZONE NOT NULL, "last_preview" character varying(120) NOT NULL DEFAULT '', "unread_count" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_864528ec4274360a40f66c29845" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_conversation_inbox" ON "conversation" ("tenant_id", "status", "last_message_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_conversation_external" ON "conversation" ("tenant_id", "channel_id", "external_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "conversation_message" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "conversation_id" uuid NOT NULL, "direction" character varying(8) NOT NULL, "body" text NOT NULL, "author_user_id" uuid, "external_id" character varying(120), "status" character varying(10) NOT NULL, "error" character varying(300), CONSTRAINT "PK_2f8286c3560b52dba8428ac182e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_conversation_message_time" ON "conversation_message" ("tenant_id", "conversation_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "conversation_event" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "conversation_id" uuid NOT NULL, "kind" character varying(16) NOT NULL, "actor_user_id" uuid, "from_user_id" uuid, "to_user_id" uuid, "note" character varying(500), CONSTRAINT "PK_db88ccc50c29736fc3b9de122d4" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_conversation_event" ON "conversation_event" ("tenant_id", "conversation_id") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."ix_conversation_event"`);
    await queryRunner.query(`DROP TABLE "conversation_event"`);
    await queryRunner.query(
      `DROP INDEX "public"."ix_conversation_message_time"`
    );
    await queryRunner.query(`DROP TABLE "conversation_message"`);
    await queryRunner.query(`DROP INDEX "public"."uq_conversation_external"`);
    await queryRunner.query(`DROP INDEX "public"."ix_conversation_inbox"`);
    await queryRunner.query(`DROP TABLE "conversation"`);
    await queryRunner.query(`DROP INDEX "public"."uq_inbox_channel_token"`);
    await queryRunner.query(`DROP TABLE "inbox_channel"`);
  }
}
