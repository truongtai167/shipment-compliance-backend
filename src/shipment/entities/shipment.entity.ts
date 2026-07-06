import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ValidationIssue } from './validation-issue.entity';
import { AuditLog } from './audit-log.entity';

const numericTransformer = {
  to: (value: number | null) => value,
  from: (value: string | null) => (value ? parseFloat(value) : null),
};

@Entity()
export class Shipment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', unique: true })
  shipment_reference: string;

  @Column({ type: 'varchar', nullable: true })
  exporter: string | null;

  @Column({ type: 'varchar', nullable: true })
  importer: string | null;

  @Column({ type: 'varchar', nullable: true })
  invoice_number: string | null;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  invoice_value: number | null;

  @Column({ type: 'varchar', nullable: true })
  currency: string | null;

  @Column({ type: 'text', nullable: true })
  goods_description: string | null;

  @Column({ type: 'varchar', nullable: true })
  hs_code: string | null;

  @Column({ type: 'varchar', nullable: true })
  country_of_origin: string | null;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 3,
    nullable: true,
    transformer: numericTransformer,
  })
  gross_weight: number | null;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 3,
    nullable: true,
    transformer: numericTransformer,
  })
  net_weight: number | null;

  @Column({ type: 'integer', nullable: true })
  number_of_packages: number | null;

  @Column({ type: 'varchar', nullable: true })
  container_number: string | null;

  @Column({ type: 'varchar', nullable: true })
  bill_of_lading_number: string | null;

  @Column({ type: 'varchar', nullable: true })
  packaging_type: string | null;

  @Column({ type: 'boolean', nullable: true })
  ispm15_certified: boolean | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  arrival_date: Date | null;

  @Column({ type: 'varchar', default: 'PENDING' })
  current_status: string | null;

  @OneToMany(() => ValidationIssue, (issue) => issue.shipment, { cascade: true })
  validationIssues: ValidationIssue[];

  @OneToMany(() => AuditLog, (log) => log.shipment, { cascade: true })
  auditLogs: AuditLog[];
}
