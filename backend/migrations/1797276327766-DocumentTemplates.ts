import { MigrationInterface, QueryRunner } from 'typeorm';

export class DocumentTemplates1797276327766 implements MigrationInterface {
  name = 'DocumentTemplates1797276327766';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "doc_template" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(120) NOT NULL, "kind" character varying(20) NOT NULL, "body" text NOT NULL, "logo_data" text, "is_default" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_69d34d636de5a4d80cf23cc2f16" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_doc_template_kind" ON "doc_template" ("tenant_id", "kind") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."ix_doc_template_kind"`);
    await queryRunner.query(`DROP TABLE "doc_template"`);
  }
}
