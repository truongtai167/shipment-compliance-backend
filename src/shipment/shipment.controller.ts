import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Res,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ShipmentService } from './shipment.service';
import { HsClassificationResult } from '../ai/models/hs-classification-result.model';
import { BulkImportDto, CreateShipmentDto } from './dto/create-shipment.dto';
import { Shipment } from './entities/shipment.entity';
import { ValidationIssue } from './entities/validation-issue.entity';
import { ReadinessReport } from './models/readiness-report.model';
import { AuditLog } from './entities/audit-log.entity';

@ApiTags('shipments')
@Controller('shipments')
export class ShipmentController {
  constructor(private readonly shipmentService: ShipmentService) { }

  @Get('download-template')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @ApiOperation({ summary: 'Download a CSV template for bulk shipment import' })
  @ApiProduces('text/csv')
  @ApiOkResponse({ description: 'CSV template file.' })
  downloadTemplate(@Res() res: Response): void {
    const headers = 'shipment_reference,exporter,importer,invoice_value,currency,goods_description,hs_code,gross_weight,net_weight,container_number,arrival_date';
    const example1 = 'SAF-IMPORT-2026-001,BlueRiver Trading,RedOcean Logistics,125000,USD,High-grade Microprocessors and Circuit Boards,8542.31.00,8450.50,8120.00,CSQU3054383,2026-07-20T00:00:00Z';
    const example2 = 'SAF-IMPORT-2026-002,Gia Lam Woodworks,EuroBuild NV,14500,EUR,Handcrafted Oak Flooring Planks,4407.91.90,24500,24100,TEMU1234567,2026-07-18T00:00:00Z';
    const example3 = 'SAF-IMPORT-2026-003,Silicon Tech,VinaImport Corp,84000,USD,Lithium Batteries and Enclosures,8507.60.00,4200,4100,HLXU8765432,2026-07-25T00:00:00Z';
    const csvContent = [headers, example1, example2, example3].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="shipment_template.csv"');
    res.send(csvContent);
  }

  @Post()
  @ApiOperation({ summary: 'Create a shipment' })
  @ApiBody({ type: CreateShipmentDto })
  @ApiOkResponse({ description: 'Created shipment.' })
  async create(@Body() createDto: CreateShipmentDto): Promise<Shipment> {
    return await this.shipmentService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all shipments' })
  @ApiOkResponse({ description: 'Shipment list.' })
  async findAll(): Promise<Shipment[]> {
    return await this.shipmentService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a shipment by id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Shipment details.' })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Shipment> {
    return await this.shipmentService.findOne(id);
  }

  @Post(':id/documents')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ingest document JSON for a shipment' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({
    schema: {
      type: 'object',
      additionalProperties: true,
      example: {
        invoice_number: 'INV-2026-001',
        bill_of_lading_number: 'BL-2026-001',
      },
    },
  })
  @ApiOkResponse({ description: 'Updated shipment.' })
  async ingestDocument(
    @Param('id', ParseIntPipe) id: number,
    @Body() documentJson: Record<string, any>,
  ): Promise<Shipment> {
    return await this.shipmentService.ingestDocument(id, documentJson);
  }

  @Post(':id/validate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Validate a shipment and return validation issues' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Validation issues found for the shipment.' })
  async validate(@Param('id', ParseIntPipe) id: number): Promise<ValidationIssue[]> {
    return await this.shipmentService.validate(id);
  }

  @Get(':id/issues')
  @ApiOperation({ summary: 'Get validation issues for a shipment' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Validation issues for the shipment.' })
  async getIssues(@Param('id', ParseIntPipe) id: number): Promise<ValidationIssue[]> {
    return await this.shipmentService.getIssues(id);
  }

  @Get(':id/readiness-report')
  @ApiOperation({ summary: 'Get a shipment readiness report' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Readiness report.' })
  async getReadinessReport(@Param('id', ParseIntPipe) id: number): Promise<ReadinessReport> {
    return await this.shipmentService.getReadinessReport(id);
  }

  @Get(':id/audit-log')
  @ApiOperation({ summary: 'Get audit log entries for a shipment' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Audit log entries.' })
  async getAuditLog(@Param('id', ParseIntPipe) id: number): Promise<AuditLog[]> {
    return await this.shipmentService.getAuditLog(id);
  }

  @Post(':id/suggest-hs-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suggest an HS code for a shipment' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'HS classification suggestion.' })
  async suggestHsCode(@Param('id', ParseIntPipe) id: number): Promise<HsClassificationResult> {
    return await this.shipmentService.suggestHsCode(id);
  }

  @Post('bulk-import')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bulk import shipments from CSV data' })
  @ApiBody({ type: BulkImportDto })
  @ApiOkResponse({ description: 'Bulk import result.' })
  async bulkImport(@Body() body: BulkImportDto): Promise<{
    created: number;
    skippedDuplicates: string[];
    skippedInvalid: number;
  }> {
    return await this.shipmentService.bulkImport(body.csvData);
  }
}
