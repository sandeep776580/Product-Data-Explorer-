import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProductTable20250924161108 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE EXTENSION IF NOT EXISTS "pgcrypto";
            CREATE TABLE IF NOT EXISTS "product" (
                "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                "source_id" text UNIQUE,
                "title" text NOT NULL,
                "author" text,
                "price" numeric,
                "currency" text,
                "image_url" text,
                "source_url" text UNIQUE,
                "description" text,
                "last_scraped_at" timestamptz
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "product";`);
    }
}
