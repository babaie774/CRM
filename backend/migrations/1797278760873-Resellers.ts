import { MigrationInterface, QueryRunner } from 'typeorm';

export class Resellers1797278760873 implements MigrationInterface {
  name = 'Resellers1797278760873';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "reseller" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "region" character varying(60), "commission_rate" numeric(5,2) NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "note" character varying(500), CONSTRAINT "PK_fbb203c7b490e89a011e62f2faf" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_reseller_contact" ON "reseller" ("tenant_id", "contact_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "reseller_customer" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "reseller_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "assigned_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_10378da93e2ed0ef912852307e8" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_reseller_customer_reseller" ON "reseller_customer" ("tenant_id", "reseller_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_reseller_customer_contact" ON "reseller_customer" ("tenant_id", "contact_id") WHERE "deleted_at" IS NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."uq_reseller_customer_contact"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."ix_reseller_customer_reseller"`
    );
    await queryRunner.query(`DROP TABLE "reseller_customer"`);
    await queryRunner.query(`DROP INDEX "public"."uq_reseller_contact"`);
    await queryRunner.query(`DROP TABLE "reseller"`);
  }
}
