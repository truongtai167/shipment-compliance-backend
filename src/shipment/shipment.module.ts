import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiModule } from '../ai/ai.module';
import { Shipment } from './entities/shipment.entity';
import { ValidationIssue } from './entities/validation-issue.entity';
import { AuditLog } from './entities/audit-log.entity';
import { ShipmentService } from './shipment.service';
import { ShipmentValidationService } from './shipment.validation.service';
import { ShipmentController } from './shipment.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Shipment, ValidationIssue, AuditLog]), AiModule],
  controllers: [ShipmentController],
  providers: [ShipmentService, ShipmentValidationService],
  exports: [ShipmentService, ShipmentValidationService],
})
export class ShipmentModule {}
