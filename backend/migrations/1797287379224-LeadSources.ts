import { MigrationInterface, QueryRunner } from 'typeorm';

export class LeadSources1797287379224 implements MigrationInterface {
  name = 'LeadSources1797287379224';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "lead_source" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "kind" character varying(20) NOT NULL, "token" character varying(64) NOT NULL, "credentials" jsonb NOT NULL DEFAULT '{}', "is_active" boolean NOT NULL DEFAULT true, "campaign_id" uuid, "lead_count" integer NOT NULL DEFAULT '0', "last_received_at" TIMESTAMP WITH TIME ZONE, "last_error" character varying(300), CONSTRAINT "PK_d8406364d4f704b0083b01b1a06" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_lead_source_token" ON "lead_source" ("token") `
    );
    await queryRunner.query(
      `CREATE TABLE "lead_source_event" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "source_id" uuid NOT NULL, "external_id" character varying(120) NOT NULL, "status" character varying(20) NOT NULL, "lead_id" uuid, "contact_name" character varying(80), "error" character varying(300), CONSTRAINT "PK_22257aa7fa0bb36ce77352b4d4d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_lead_source_event_external" ON "lead_source_event" ("source_id", "external_id") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."uq_lead_source_event_external"`
    );
    await queryRunner.query(`DROP TABLE "lead_source_event"`);
    await queryRunner.query(`DROP INDEX "public"."uq_lead_source_token"`);
    await queryRunner.query(`DROP TABLE "lead_source"`);
  }
}
