import { MigrationInterface, QueryRunner } from 'typeorm';

export class CustomRolesAndBranches1797281206235 implements MigrationInterface {
  name = 'CustomRolesAndBranches1797281206235';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_custom_role" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "role_id" uuid NOT NULL, CONSTRAINT "PK_59c0173eb11a699db1b3257fe87" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_user_custom_role_role" ON "user_custom_role" ("tenant_id", "role_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_user_custom_role_user" ON "user_custom_role" ("tenant_id", "user_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "org_unit" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "kind" character varying(10) NOT NULL, "parent_id" uuid, CONSTRAINT "PK_ba1c59043dc14bb66023c1d07c7" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_org_unit_parent" ON "org_unit" ("tenant_id", "parent_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "org_unit_member" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "unit_id" uuid NOT NULL, "user_id" uuid NOT NULL, CONSTRAINT "PK_275f054cd6a8acfda61525b55a1" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_org_unit_member_user" ON "org_unit_member" ("tenant_id", "user_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_org_unit_member" ON "org_unit_member" ("tenant_id", "unit_id", "user_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "custom_role" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "description" character varying(300), "base_role" character varying(20) NOT NULL, "sections" jsonb NOT NULL DEFAULT '{}', "hidden_fields" jsonb NOT NULL DEFAULT '{}', CONSTRAINT "PK_0ea20145fa6c84fe09397231351" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_custom_role_tenant_name" ON "custom_role" ("tenant_id", "name") WHERE "deleted_at" IS NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."uq_custom_role_tenant_name"`);
    await queryRunner.query(`DROP TABLE "custom_role"`);
    await queryRunner.query(`DROP INDEX "public"."uq_org_unit_member"`);
    await queryRunner.query(`DROP INDEX "public"."idx_org_unit_member_user"`);
    await queryRunner.query(`DROP TABLE "org_unit_member"`);
    await queryRunner.query(`DROP INDEX "public"."idx_org_unit_parent"`);
    await queryRunner.query(`DROP TABLE "org_unit"`);
    await queryRunner.query(`DROP INDEX "public"."uq_user_custom_role_user"`);
    await queryRunner.query(`DROP INDEX "public"."idx_user_custom_role_role"`);
    await queryRunner.query(`DROP TABLE "user_custom_role"`);
  }
}
