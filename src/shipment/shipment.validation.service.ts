import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Shipment } from './entities/shipment.entity';
import { ValidationIssue } from './entities/validation-issue.entity';

@Injectable()
export class ShipmentValidationService {
  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
  ) {}

  /**
   * Runs all validation rules on the provided shipment.
   * Does NOT save validation issues to the database.
   */
  async validateShipment(shipment: Shipment): Promise<ValidationIssue[]> {
    const issues: ValidationIssue[] = [];

    // Helper to create an issue
    const addIssue = (
      type: string,
      severity: 'low' | 'medium' | 'high' | 'critical',
      field: string,
      explanation: string,
      action: string,
    ) => {
      const issue = new ValidationIssue();
      issue.issue_type = type;
      issue.severity = severity;
      issue.field_involved = field;
      issue.explanation = explanation;
      issue.suggested_action = action;
      issue.shipment = shipment;
      issues.push(issue);
    };

    // 1. Missing required fields
    const requiredFields: Array<keyof Shipment> = [
      'shipment_reference',
      'exporter',
      'importer',
      'invoice_number',
      'invoice_value',
      'currency',
      'goods_description',
      'gross_weight',
      'net_weight',
      'number_of_packages',
      'arrival_date',
    ];

    for (const field of requiredFields) {
      const val = shipment[field];
      if (val === undefined || val === null || val === '') {
        const severity = field === 'shipment_reference' ? 'critical' : 'high';
        addIssue(
          'MISSING_REQUIRED_FIELD',
          severity,
          field,
          `Field '${field}' is required but is missing.`,
          `Provide the missing value for '${field}'.`,
        );
      }
    }

    // 2. Invalid HS code format (if hs_code is present)
    if (shipment.hs_code) {
      const cleanHs = shipment.hs_code.replace(/[\s\.-]/g, '');
      const isNumeric = /^\d+$/.test(cleanHs);
      if (!isNumeric || cleanHs.length < 6 || cleanHs.length > 10) {
        addIssue(
          'INVALID_HS_CODE_FORMAT',
          'medium',
          'hs_code',
          `HS Code '${shipment.hs_code}' is invalid. Must be 6 to 10 digits.`,
          `Correct the HS Code format (must be 6-10 digits, e.g. 123456).`,
        );
      }
    }

    // 3. Missing country of origin
    if (!shipment.country_of_origin || shipment.country_of_origin.trim() === '') {
      addIssue(
        'MISSING_COUNTRY_OF_ORIGIN',
        'medium',
        'country_of_origin',
        'Country of origin is missing.',
        'Specify the country of origin.',
      );
    }

    // 4. Gross weight < Net weight
    if (
      shipment.gross_weight !== null &&
      shipment.gross_weight !== undefined &&
      shipment.net_weight !== null &&
      shipment.net_weight !== undefined
    ) {
      if (shipment.gross_weight < shipment.net_weight) {
        addIssue(
          'INVALID_WEIGHT',
          'critical',
          'gross_weight',
          `Gross weight (${shipment.gross_weight}) cannot be less than Net weight (${shipment.net_weight}).`,
          'Verify and correct weight measurements.',
        );
      }
    }

    // 5. Missing Bill of Lading
    if (!shipment.bill_of_lading_number || shipment.bill_of_lading_number.trim() === '') {
      addIssue(
        'MISSING_BILL_OF_LADING',
        'high',
        'bill_of_lading_number',
        'Bill of Lading number is missing.',
        'Add the Bill of Lading reference number.',
      );
    }

    // 6. Invalid container number format (if container_number is present)
    if (shipment.container_number && shipment.container_number.trim() !== '') {
      // ISO 6346: 4 letters followed by 7 digits
      const containerRegex = /^[A-Z]{4}\d{7}$/;
      if (!containerRegex.test(shipment.container_number)) {
        addIssue(
          'INVALID_CONTAINER_FORMAT',
          'high',
          'container_number',
          `Container number '${shipment.container_number}' is invalid. Must match ISO 6346 (4 letters followed by 7 digits).`,
          'Correct the container number format (e.g., ABCD1234567).',
        );
      }
    }

    // 7. Missing/suspicious invoice value
    if (
      shipment.invoice_value !== null &&
      shipment.invoice_value !== undefined &&
      shipment.invoice_value <= 0
    ) {
      addIssue(
        'SUSPICIOUS_INVOICE_VALUE',
        'critical',
        'invoice_value',
        `Invoice value is suspicious (${shipment.invoice_value}). Must be greater than 0.`,
        'Verify and update the invoice value to a positive amount.',
      );
    }

    // 8. If packaging_type is 'wood' (or similar) but missing ispm15_certified
    if (
      shipment.packaging_type &&
      shipment.packaging_type.toLowerCase().includes('wood')
    ) {
      if (shipment.ispm15_certified !== true) {
        addIssue(
          'MISSING_ISPM15_CERTIFICATION',
          'high',
          'ispm15_certified',
          `Packaging type is '${shipment.packaging_type}' (wood-based) but ISPM 15 certification is missing or false.`,
          'Verify and provide ISPM 15 certification for wood packaging.',
        );
      }
    }

    // 9. Arrival date too old compared to permitted review window (e.g. older than 30 days)
    if (shipment.arrival_date) {
      const arrival = new Date(shipment.arrival_date);
      const limitDate = new Date();
      limitDate.setDate(limitDate.getDate() - 30); // 30 days ago
      if (arrival < limitDate) {
        addIssue(
          'EXPIRED_ARRIVAL_DATE',
          'medium',
          'arrival_date',
          `Arrival date (${arrival.toISOString().split('T')[0]}) is more than 30 days in the past.`,
          'Update the arrival date or request administrative override.',
        );
      }
    }

    // 10. Duplicate shipment_reference
    if (shipment.shipment_reference) {
      const isNew = !shipment.id;
      const duplicate = await this.shipmentRepository.findOne({
        where: isNew
          ? { shipment_reference: shipment.shipment_reference }
          : { shipment_reference: shipment.shipment_reference, id: Not(shipment.id) },
      });

      if (duplicate) {
        addIssue(
          'DUPLICATE_REFERENCE',
          'critical',
          'shipment_reference',
          `Shipment reference '${shipment.shipment_reference}' already exists in the system.`,
          'Use a unique shipment reference.',
        );
      }
    }

    return issues;
  }
}
