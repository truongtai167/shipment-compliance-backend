import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shipment } from './entities/shipment.entity';
import { ValidationIssue } from './entities/validation-issue.entity';
import { AuditLog } from './entities/audit-log.entity';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { ShipmentValidationService } from './shipment.validation.service';
import { ReadinessReport } from './models/readiness-report.model';
import { ClassifierService } from '../ai/classifier.service';
import { HsClassificationResult } from '../ai/models/hs-classification-result.model';

@Injectable()
export class ShipmentService {
  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
    @InjectRepository(ValidationIssue)
    private readonly validationIssueRepository: Repository<ValidationIssue>,
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
    private readonly validationService: ShipmentValidationService,
    private readonly classifierService: ClassifierService,
  ) {}

  /**
   * Helper to write an audit log entry.
   */
  private async logAudit(
    shipment: Shipment,
    action: string,
    actor: string,
    details?: string,
  ): Promise<AuditLog> {
    const log = new AuditLog();
    log.shipment = shipment;
    log.action = action;
    log.actor = actor;
    log.details = details || null;
    return await this.auditLogRepository.save(log);
  }

  /**
   * Creates a new shipment and writes an audit log.
   */
  async create(createDto: CreateShipmentDto): Promise<Shipment> {
    const shipment = this.shipmentRepository.create(createDto);
    const saved = await this.shipmentRepository.save(shipment);
    await this.logAudit(
      saved,
      'CREATE_SHIPMENT',
      'user',
      `Shipment created with reference: ${saved.shipment_reference}`,
    );
    return saved;
  }

  /**
   * Retrieves all shipments ordered by ID descending.
   */
  async findAll(): Promise<Shipment[]> {
    return await this.shipmentRepository.find({
      order: { id: 'DESC' },
    });
  }

  /**
   * Finds a shipment by ID. Throws NotFoundException if not found.
   */
  async findOne(id: number): Promise<Shipment> {
    const shipment = await this.shipmentRepository.findOneBy({ id });
    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }
    return shipment;
  }

  /**
   * Ingests a mock document JSON, maps its fields to shipment schema,
   * updates the shipment, and records an audit log.
   */
  async ingestDocument(id: number, documentJson: Record<string, any>): Promise<Shipment> {
    const shipment = await this.findOne(id);

    // Map potential document keys to entity property names
    const mappedData: Partial<Shipment> = {};
    const keyMappings: Record<string, keyof Shipment> = {
      shipment_reference: 'shipment_reference',
      shipment_ref: 'shipment_reference',
      ref: 'shipment_reference',
      exporter: 'exporter',
      importer: 'importer',
      invoice_number: 'invoice_number',
      invoice_value: 'invoice_value',
      invoice_value_usd: 'invoice_value',
      currency: 'currency',
      goods_description: 'goods_description',
      goods_desc: 'goods_description',
      hs_code: 'hs_code',
      country_of_origin: 'country_of_origin',
      origin_country: 'country_of_origin',
      gross_weight: 'gross_weight',
      gross_weight_kg: 'gross_weight',
      net_weight: 'net_weight',
      net_weight_kg: 'net_weight',
      number_of_packages: 'number_of_packages',
      packages_count: 'number_of_packages',
      container_number: 'container_number',
      container_num: 'container_number',
      bill_of_lading_number: 'bill_of_lading_number',
      bill_of_lading: 'bill_of_lading_number',
      bol: 'bill_of_lading_number',
      packaging_type: 'packaging_type',
      ispm15_certified: 'ispm15_certified',
      ispm15: 'ispm15_certified',
      arrival_date: 'arrival_date',
      arrival: 'arrival_date',
    };

    for (const [docKey, value] of Object.entries(documentJson)) {
      const targetKey = keyMappings[docKey] || keyMappings[docKey.toLowerCase()];
      if (targetKey) {
        if (targetKey === 'arrival_date' && typeof value === 'string') {
          mappedData.arrival_date = new Date(value);
        } else if (
          (targetKey === 'invoice_value' ||
            targetKey === 'gross_weight' ||
            targetKey === 'net_weight') &&
          typeof value === 'string'
        ) {
          mappedData[targetKey] = parseFloat(value) as any;
        } else {
          mappedData[targetKey] = value;
        }
      }
    }

    // Merge mapped data into shipment
    Object.assign(shipment, mappedData);
    const saved = await this.shipmentRepository.save(shipment);

    await this.logAudit(
      saved,
      'DOCUMENT_INGEST',
      'system',
      `Ingested document data: ${JSON.stringify(documentJson)}`,
    );

    return saved;
  }

  /**
   * Runs the validation engine, persists any issues, updates the shipment status,
   * and records an audit log.
   */
  async validate(id: number): Promise<ValidationIssue[]> {
    const shipment = await this.findOne(id);

    // Run validation rules
    const newIssues = await this.validationService.validateShipment(shipment);

    // Remove old validation issues
    await this.validationIssueRepository.delete({ shipment: { id } });

    // Save new validation issues
    if (newIssues.length > 0) {
      await this.validationIssueRepository.save(newIssues);
    }

    // Determine and update shipment status
    const hasCriticalOrHigh = newIssues.some(
      (issue) => issue.severity === 'critical' || issue.severity === 'high',
    );
    const hasMediumOrLow = newIssues.some(
      (issue) => issue.severity === 'medium' || issue.severity === 'low',
    );

    let newStatus = 'VALIDATED';
    if (hasCriticalOrHigh) {
      newStatus = 'FAILED_VALIDATION';
    } else if (hasMediumOrLow) {
      newStatus = 'VALIDATED_WITH_WARNINGS';
    }

    shipment.current_status = newStatus;
    await this.shipmentRepository.save(shipment);

    await this.logAudit(
      shipment,
      'VALIDATE',
      'system',
      `Shipment validated. Status updated to ${newStatus}. Found ${newIssues.length} validation issues.`,
    );

    return newIssues;
  }

  /**
   * Retrieves all validation issues for a shipment.
   */
  async getIssues(id: number): Promise<ValidationIssue[]> {
    await this.findOne(id); // ensure exists
    return await this.validationIssueRepository.find({
      where: { shipment: { id } },
      order: { id: 'ASC' },
    });
  }

  /**
   * Generates a readiness report on-the-fly for a shipment.
   */
  async getReadinessReport(id: number): Promise<ReadinessReport> {
    const shipment = await this.findOne(id);
    const issues = await this.getIssues(id);

    const criticalBlockers = issues
      .filter((issue) => issue.severity === 'critical' || issue.severity === 'high')
      .map((issue) => issue.explanation);

    const warnings = issues
      .filter((issue) => issue.severity === 'medium' || issue.severity === 'low')
      .map((issue) => issue.explanation);

    const suggestedNextActions = issues.map((issue) => issue.suggested_action);
    if (suggestedNextActions.length === 0) {
      suggestedNextActions.push('Proceed with customs clearance and freight transit.');
    }

    const requiresHumanReview = criticalBlockers.length > 0;

    return {
      shipmentSummary: {
        id: shipment.id,
        shipment_reference: shipment.shipment_reference,
        exporter: shipment.exporter,
        importer: shipment.importer,
        arrival_date: shipment.arrival_date,
      },
      currentStatus: shipment.current_status,
      totalIssues: issues.length,
      criticalBlockers,
      warnings,
      suggestedNextActions,
      requiresHumanReview,
    };
  }

  /**
   * Retrieves audit logs for a shipment.
   */
  async getAuditLog(id: number): Promise<AuditLog[]> {
    await this.findOne(id); // ensure exists
    return await this.auditLogRepository.find({
      where: { shipment: { id } },
      order: { timestamp: 'DESC' },
    });
  }

  /**
   * Delegates HS code suggestion to the AI classification layer.
   */
  async suggestHsCode(id: number): Promise<HsClassificationResult> {
    const shipment = await this.findOne(id);
    return this.classifierService.classifyHsCode(shipment.goods_description || '');
  }

  /**
   * Parses raw CSV string and imports multiple shipment records.
   * Skips rows whose shipment_reference already exists in the system.
   */
  async bulkImport(csvText: string): Promise<{
    created: number;
    skippedDuplicates: string[];
    skippedInvalid: number;
  }> {
    const rows = this.parseCsv(csvText);

    if (rows.length === 0) {
      throw new BadRequestException(
        'CSV file has no valid data rows. Ensure the file has a header row and at least one data row.',
      );
    }

    let created = 0;
    const skippedDuplicates: string[] = [];
    let skippedInvalid = 0;

    for (const row of rows) {
      if (!row.shipment_reference) {
        skippedInvalid++;
        continue;
      }

      const existing = await this.shipmentRepository.findOneBy({
        shipment_reference: row.shipment_reference,
      });

      if (existing) {
        skippedDuplicates.push(row.shipment_reference);
        continue;
      }

      const shipmentDto: CreateShipmentDto = {
        shipment_reference: row.shipment_reference,
        exporter: row.exporter || null,
        importer: row.importer || null,
        invoice_number: row.invoice_number || null,
        invoice_value: row.invoice_value ? parseFloat(row.invoice_value) : null,
        currency: row.currency || null,
        goods_description: row.goods_description || null,
        hs_code: row.hs_code || null,
        country_of_origin: row.country_of_origin || null,
        gross_weight: row.gross_weight ? parseFloat(row.gross_weight) : null,
        net_weight: row.net_weight ? parseFloat(row.net_weight) : null,
        number_of_packages: row.number_of_packages
          ? parseInt(row.number_of_packages, 10)
          : null,
        container_number: row.container_number || null,
        bill_of_lading_number: row.bill_of_lading_number || null,
        packaging_type: row.packaging_type || null,
        ispm15_certified:
          row.ispm15_certified === 'true' || row.ispm15_certified === '1'
            ? true
            : row.ispm15_certified === 'false' || row.ispm15_certified === '0'
              ? false
              : null,
        arrival_date: row.arrival_date ? new Date(row.arrival_date) : null,
      };

      const shipment = this.shipmentRepository.create(shipmentDto);
      const saved = await this.shipmentRepository.save(shipment);

      await this.logAudit(
        saved,
        'BULK_IMPORT',
        'system',
        `Imported via CSV bulk upload. Ref: ${saved.shipment_reference}`,
      );

      created++;
    }

    if (created === 0) {
      if (skippedDuplicates.length > 0) {
        const refs = skippedDuplicates.slice(0, 5).join(', ');
        const suffix =
          skippedDuplicates.length > 5
            ? ` and ${skippedDuplicates.length - 5} more`
            : '';
        throw new BadRequestException(
          `No shipments imported. All ${skippedDuplicates.length} row(s) have duplicate shipment_reference already in the system: ${refs}${suffix}`,
        );
      }

      throw new BadRequestException(
        `No shipments imported. ${skippedInvalid} row(s) are missing shipment_reference.`,
      );
    }

    return { created, skippedDuplicates, skippedInvalid };
  }

  /**
   * Helper CSV line-and-quote parser
   */
  private parseCsv(csvText: string): Record<string, string>[] {
    const lines = csvText.split(/\r?\n/);
    if (lines.length < 2) return [];

    const headers = this.parseCsvLine(lines[0]).map((h) =>
      h.trim().replace(/^\ufeff/, '').replace(/^["']|["']$/g, ''),
    );
    const results: Record<string, string>[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const values = this.parseCsvLine(line);
      const row: Record<string, string> = {};

      headers.forEach((header, index) => {
        const cleanHeader = header.trim().replace(/^["']|["']$/g, '');
        const rawValue = values[index] !== undefined ? values[index] : '';
        row[cleanHeader] = rawValue.trim().replace(/^["']|["']$/g, '');
      });

      results.push(row);
    }
    return results;
  }

  private parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  }
}
