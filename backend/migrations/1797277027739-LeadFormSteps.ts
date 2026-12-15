import { MigrationInterface, QueryRunner } from 'typeorm';

export class LeadFormSteps1797277027739 implements MigrationInterface {
  name = 'LeadFormSteps1797277027739';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "lead_form_draft" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "form_id" uuid NOT NULL, "token" character varying(64) NOT NULL, "lead_id" uuid NOT NULL, "data" jsonb NOT NULL, "appointment_id" uuid, "completed_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_5fc33cacf24016a23f23f38a46c" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_lead_form_draft_token" ON "lead_form_draft" ("token") `
    );
    await queryRunner.query(
      `ALTER TABLE "lead_form" ADD "is_multi_step" boolean NOT NULL DEFAULT false`
    );
    await queryRunner.query(`ALTER TABLE "lead_form" ADD "booking" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "lead_form" DROP COLUMN "booking"`);
    await queryRunner.query(
      `ALTER TABLE "lead_form" DROP COLUMN "is_multi_step"`
    );
    await queryRunner.query(`DROP INDEX "public"."uq_lead_form_draft_token"`);
    await queryRunner.query(`DROP TABLE "lead_form_draft"`);
  }
}
