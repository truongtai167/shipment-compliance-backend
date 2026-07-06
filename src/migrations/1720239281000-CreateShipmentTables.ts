import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateShipmentTables1720239281000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create shipment table
    await queryRunner.query(`
      CREATE TABLE "shipment" (
        "id" SERIAL PRIMARY KEY,
        "shipment_reference" VARCHAR NOT NULL UNIQUE,
        "exporter" VARCHAR,
        "importer" VARCHAR,
        "invoice_number" VARCHAR,
        "invoice_value" DECIMAL(15, 2),
        "currency" VARCHAR,
        "goods_description" TEXT,
        "hs_code" VARCHAR,
        "country_of_origin" VARCHAR,
        "gross_weight" DECIMAL(12, 3),
        "net_weight" DECIMAL(12, 3),
        "number_of_packages" INTEGER,
        "container_number" VARCHAR,
        "bill_of_lading_number" VARCHAR,
        "packaging_type" VARCHAR,
        "ispm15_certified" BOOLEAN,
        "arrival_date" TIMESTAMP WITH TIME ZONE,
        "current_status" VARCHAR NOT NULL DEFAULT 'PENDING'
      )
    `);

    // 2. Create validation_issue table
    await queryRunner.query(`
      CREATE TABLE "validation_issue" (
        "id" SERIAL PRIMARY KEY,
        "shipmentId" INTEGER NOT NULL REFERENCES "shipment"("id") ON DELETE CASCADE,
        "issue_type" VARCHAR NOT NULL,
        "severity" VARCHAR NOT NULL CHECK ("severity" IN ('low', 'medium', 'high', 'critical')),
        "field_involved" VARCHAR,
        "explanation" TEXT NOT NULL,
        "suggested_action" TEXT NOT NULL
      )
    `);

    // 3. Create audit_log table
    await queryRunner.query(`
      CREATE TABLE "audit_log" (
        "id" SERIAL PRIMARY KEY,
        "shipmentId" INTEGER NOT NULL REFERENCES "shipment"("id") ON DELETE CASCADE,
        "timestamp" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "action" VARCHAR NOT NULL,
        "actor" VARCHAR NOT NULL,
        "details" TEXT
      )
    `);

    // Create index on foreign keys for optimization
    await queryRunner.query(`
      CREATE INDEX "IDX_validation_issue_shipmentId" ON "validation_issue"("shipmentId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_audit_log_shipmentId" ON "audit_log"("shipmentId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_audit_log_shipmentId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_validation_issue_shipmentId"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "audit_log"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "validation_issue"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "shipment"`);
  }
}
