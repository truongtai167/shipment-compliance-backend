import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateShipmentDto {
  @ApiProperty({
    example: 'SAF-IMPORT-2026-001',
    description: 'Unique shipment reference used to identify the import shipment.',
  })
  shipment_reference: string;

  @ApiPropertyOptional({ example: 'BlueRiver Trading', nullable: true })
  exporter?: string | null;

  @ApiPropertyOptional({ example: 'RedOcean Logistics', nullable: true })
  importer?: string | null;

  @ApiPropertyOptional({ example: 'INV-2026-001', nullable: true })
  invoice_number?: string | null;

  @ApiPropertyOptional({ example: 125000, nullable: true })
  invoice_value?: number | null;

  @ApiPropertyOptional({ example: 'USD', nullable: true })
  currency?: string | null;

  @ApiPropertyOptional({
    example: 'High-grade Microprocessors and Circuit Boards',
    nullable: true,
  })
  goods_description?: string | null;

  @ApiPropertyOptional({ example: '8542.31.00', nullable: true })
  hs_code?: string | null;

  @ApiPropertyOptional({ example: 'VN', nullable: true })
  country_of_origin?: string | null;

  @ApiPropertyOptional({ example: 8450.5, nullable: true })
  gross_weight?: number | null;

  @ApiPropertyOptional({ example: 8120, nullable: true })
  net_weight?: number | null;

  @ApiPropertyOptional({ example: 42, nullable: true })
  number_of_packages?: number | null;

  @ApiPropertyOptional({ example: 'CSQU3054383', nullable: true })
  container_number?: string | null;

  @ApiPropertyOptional({ example: 'BL-2026-001', nullable: true })
  bill_of_lading_number?: string | null;

  @ApiPropertyOptional({ example: 'Pallets', nullable: true })
  packaging_type?: string | null;

  @ApiPropertyOptional({ example: true, nullable: true })
  ispm15_certified?: boolean | null;

  @ApiPropertyOptional({
    example: '2026-07-20T00:00:00Z',
    nullable: true,
    oneOf: [{ type: 'string', format: 'date-time' }, { type: 'string' }],
  })
  arrival_date?: string | Date | null;

  @ApiPropertyOptional({ example: 'pending_validation', nullable: true })
  current_status?: string | null;
}

export class BulkImportDto {
  @ApiProperty({
    description: 'CSV payload using the template columns.',
    example:
      'shipment_reference,exporter,importer,invoice_value,currency,goods_description,hs_code,gross_weight,net_weight,container_number,arrival_date\nSAF-IMPORT-2026-001,BlueRiver Trading,RedOcean Logistics,125000,USD,High-grade Microprocessors and Circuit Boards,8542.31.00,8450.50,8120.00,CSQU3054383,2026-07-20T00:00:00Z',
  })
  csvData: string;
}
