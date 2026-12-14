import { MigrationInterface, QueryRunner } from 'typeorm';

export class DataImport1797290106901 implements MigrationInterface {
  name = 'DataImport1797290106901';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "import_job" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "source" character varying(20) NOT NULL, "target" character varying(40) NOT NULL, "file_name" character varying(200) NOT NULL, "status" character varying(20) NOT NULL, "header" jsonb NOT NULL DEFAULT '[]', "mapping" jsonb NOT NULL DEFAULT '{}', "money_unit" character varying(10) NOT NULL, "is_duplicate_allowed" boolean NOT NULL DEFAULT false, "total_rows" integer NOT NULL DEFAULT '0', "valid_rows" integer NOT NULL DEFAULT '0', "problem_count" integer NOT NULL DEFAULT '0', "problems" jsonb NOT NULL DEFAULT '[]', "pending" jsonb NOT NULL DEFAULT '[]', "created_count" integer NOT NULL DEFAULT '0', "skipped_count" integer NOT NULL DEFAULT '0', "skipped" jsonb NOT NULL DEFAULT '[]', "created_by" uuid NOT NULL, "finished_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_65b4c7eccb8120972a7b8da7682" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_import_job_tenant_created" ON "import_job" ("tenant_id", "created_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."idx_import_job_tenant_created"`
    );
    await queryRunner.query(`DROP TABLE "import_job"`);
  }
}
