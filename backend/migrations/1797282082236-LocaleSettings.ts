import { MigrationInterface, QueryRunner } from 'typeorm';

export class LocaleSettings1797282082236 implements MigrationInterface {
  name = 'LocaleSettings1797282082236';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_locale" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "locale" character varying(8), "time_zone" character varying(64), CONSTRAINT "PK_ac2bc93f810f501a0b6ba9295de" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_user_locale_user" ON "user_locale" ("tenant_id", "user_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "locale_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "locale" character varying(8) NOT NULL, "time_zone" character varying(64) NOT NULL, "calendar" character varying(8) NOT NULL, "currency" character varying(8) NOT NULL, CONSTRAINT "PK_425b6e85697a9a8910dc16210b2" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_locale_settings_tenant" ON "locale_settings" ("tenant_id") WHERE "deleted_at" IS NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."uq_locale_settings_tenant"`);
    await queryRunner.query(`DROP TABLE "locale_settings"`);
    await queryRunner.query(`DROP INDEX "public"."uq_user_locale_user"`);
    await queryRunner.query(`DROP TABLE "user_locale"`);
  }
}
