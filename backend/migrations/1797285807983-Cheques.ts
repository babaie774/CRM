import { MigrationInterface, QueryRunner } from 'typeorm';

export class Cheques1797285807983 implements MigrationInterface {
  name = 'Cheques1797285807983';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "cheque" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "direction" character varying(10) NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'pending', "sayad_number" character varying(16) NOT NULL, "serial_number" character varying(40), "bank_name" character varying(120) NOT NULL, "branch_name" character varying(120), "party_name" character varying(120) NOT NULL, "amount" bigint NOT NULL, "issue_date" date, "due_date" date NOT NULL, "contact_id" uuid, "invoice_id" uuid, "spent_to" character varying(120), "note" character varying(500), "created_by" uuid, "status_changed_at" TIMESTAMP WITH TIME ZONE, "reminder_sent_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_bf81eabc52f4f3320378a80f77e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_cheque_contact" ON "cheque" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "ix_cheque_due" ON "cheque" ("tenant_id", "status", "due_date") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_cheque_sayad" ON "cheque" ("tenant_id", "sayad_number") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "cheque_event" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "cheque_id" uuid NOT NULL, "from_status" character varying(12), "to_status" character varying(12) NOT NULL, "note" character varying(500), "user_id" uuid, CONSTRAINT "PK_0834e60f42b426e0eecfa20d662" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_cheque_event_cheque" ON "cheque_event" ("tenant_id", "cheque_id") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."ix_cheque_event_cheque"`);
    await queryRunner.query(`DROP TABLE "cheque_event"`);
    await queryRunner.query(`DROP INDEX "public"."uq_cheque_sayad"`);
    await queryRunner.query(`DROP INDEX "public"."ix_cheque_due"`);
    await queryRunner.query(`DROP INDEX "public"."ix_cheque_contact"`);
    await queryRunner.query(`DROP TABLE "cheque"`);
  }
}
