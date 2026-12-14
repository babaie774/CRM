import { MigrationInterface, QueryRunner } from 'typeorm';

export class SetupTemplates1797290543621 implements MigrationInterface {
  name = 'SetupTemplates1797290543621';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "setup_install" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "industry" character varying(20) NOT NULL, "with_samples" boolean NOT NULL, "counts" jsonb NOT NULL DEFAULT '{}', "failed" jsonb NOT NULL DEFAULT '[]', "samples" jsonb NOT NULL DEFAULT '[]', "samples_removed_at" TIMESTAMP WITH TIME ZONE, "installed_by" uuid NOT NULL, CONSTRAINT "PK_4a3c229af71f44f1ad352b00ea8" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_setup_install_tenant_industry" ON "setup_install" ("tenant_id", "industry") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "guide_dismissal" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "key" character varying(80) NOT NULL, CONSTRAINT "PK_5e002674e7a77b113cb98ea4763" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_guide_dismissal_user_key" ON "guide_dismissal" ("tenant_id", "user_id", "key") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `ALTER TABLE "clinic_settings" ADD "is_economy" boolean NOT NULL DEFAULT false`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "clinic_settings" DROP COLUMN "is_economy"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."uq_guide_dismissal_user_key"`
    );
    await queryRunner.query(`DROP TABLE "guide_dismissal"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_setup_install_tenant_industry"`
    );
    await queryRunner.query(`DROP TABLE "setup_install"`);
  }
}
