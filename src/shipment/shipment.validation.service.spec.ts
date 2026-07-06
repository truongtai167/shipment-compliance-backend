import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShipmentValidationService } from './shipment.validation.service';
import { Shipment } from './entities/shipment.entity';

describe('ShipmentValidationService', () => {
  let service: ShipmentValidationService;
  let mockRepository: Partial<Record<keyof Repository<Shipment>, jest.Mock>>;

  beforeEach(async () => {
    mockRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShipmentValidationService,
        {
          provide: getRepositoryToken(Shipment),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ShipmentValidationService>(ShipmentValidationService);
  });

  const createValidShipment = (): Shipment => {
    const shipment = new Shipment();
    shipment.id = 1;
    shipment.shipment_reference = 'SAF-IMP-2026-0007';
    shipment.exporter = 'BlueRiver';
    shipment.importer = 'RedOcean';
    shipment.invoice_number = 'INV-999';
    shipment.invoice_value = 50000;
    shipment.currency = 'USD';
    shipment.goods_description = 'Electronics Components';
    shipment.hs_code = '8542.31.00';
    shipment.country_of_origin = 'Vietnam';
    shipment.gross_weight = 12750;
    shipment.net_weight = 12100;
    shipment.number_of_packages = 240;
    shipment.container_number = 'CSQU3054383';
    shipment.bill_of_lading_number = 'BOL-123456';
    shipment.packaging_type = 'Cardboard Boxes';
    shipment.ispm15_certified = null;
    shipment.arrival_date = new Date();
    shipment.current_status = 'PENDING';
    return shipment;
  };

  it('should validate successfully with no issues for a complete/correct shipment', async () => {
    mockRepository.findOne?.mockResolvedValue(null); // no duplicate

    const shipment = createValidShipment();
    const issues = await service.validateShipment(shipment);

    expect(issues).toHaveLength(0);
  });

  it('should flag missing required fields', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    shipment.exporter = '';
    shipment.importer = null;
    shipment.invoice_value = null;

    const issues = await service.validateShipment(shipment);

    const types = issues.map((i) => i.field_involved);
    expect(types).toContain('exporter');
    expect(types).toContain('importer');
    expect(types).toContain('invoice_value');
    expect(issues.some((i) => i.severity === 'high')).toBe(true);
  });

  it('should flag invalid HS code format', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    shipment.hs_code = '85ABC42'; // letters

    let issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'INVALID_HS_CODE_FORMAT')).toBe(true);

    shipment.hs_code = '12345'; // too short (5 digits)
    issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'INVALID_HS_CODE_FORMAT')).toBe(true);

    shipment.hs_code = '12345678901'; // too long (11 digits)
    issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'INVALID_HS_CODE_FORMAT')).toBe(true);

    // Should pass with dots removed
    shipment.hs_code = '8542.31.00';
    issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'INVALID_HS_CODE_FORMAT')).toBe(false);
  });

  it('should flag missing country of origin', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    shipment.country_of_origin = '  ';

    const issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'MISSING_COUNTRY_OF_ORIGIN')).toBe(true);
  });

  it('should flag gross weight less than net weight', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    shipment.gross_weight = 10000;
    shipment.net_weight = 12000;

    const issues = await service.validateShipment(shipment);
    const issue = issues.find((i) => i.issue_type === 'INVALID_WEIGHT');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });

  it('should flag missing Bill of Lading', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    shipment.bill_of_lading_number = '';

    const issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'MISSING_BILL_OF_LADING')).toBe(true);
  });

  it('should flag invalid container number format', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    shipment.container_number = 'CSQ3054383'; // only 3 letters, ISO requires 4

    let issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'INVALID_CONTAINER_FORMAT')).toBe(true);

    shipment.container_number = 'CSQU305438'; // only 6 digits, ISO requires 7
    issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'INVALID_CONTAINER_FORMAT')).toBe(true);
  });

  it('should flag suspicious invoice values', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    shipment.invoice_value = -100;

    const issues = await service.validateShipment(shipment);
    const issue = issues.find((i) => i.issue_type === 'SUSPICIOUS_INVOICE_VALUE');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });

  it('should flag missing ISPM15 certification for wood packaging', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    shipment.packaging_type = 'Wood Pallets';
    shipment.ispm15_certified = false;

    let issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'MISSING_ISPM15_CERTIFICATION')).toBe(true);

    // if ispm15_certified is null, it should still fail for wood packaging
    shipment.ispm15_certified = null;
    issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'MISSING_ISPM15_CERTIFICATION')).toBe(true);

    // should pass if ispm15_certified is true
    shipment.ispm15_certified = true;
    issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'MISSING_ISPM15_CERTIFICATION')).toBe(false);
  });

  it('should flag arrival date too far in the past', async () => {
    mockRepository.findOne?.mockResolvedValue(null);

    const shipment = createValidShipment();
    const oldDate = new Date();
    oldDate.setDate(oldDate.getDate() - 35); // 35 days ago
    shipment.arrival_date = oldDate;

    const issues = await service.validateShipment(shipment);
    expect(issues.some((i) => i.issue_type === 'EXPIRED_ARRIVAL_DATE')).toBe(true);
  });

  it('should flag duplicate shipment references', async () => {
    // Mock that a shipment with the same reference exists in DB
    const existingShipment = new Shipment();
    existingShipment.id = 99;
    existingShipment.shipment_reference = 'SAF-IMP-2026-0007';
    mockRepository.findOne?.mockResolvedValue(existingShipment);

    // Test validating a new shipment (no id yet)
    const shipment = createValidShipment();
    shipment.id = 0;

    const issues = await service.validateShipment(shipment);
    const issue = issues.find((i) => i.issue_type === 'DUPLICATE_REFERENCE');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });
});
