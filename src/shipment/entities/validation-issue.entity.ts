import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Shipment } from './shipment.entity';

@Entity()
export class ValidationIssue {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Shipment, (shipment) => shipment.validationIssues, {
    onDelete: 'CASCADE',
  })
  shipment: Shipment;

  @Column({ type: 'varchar' })
  issue_type: string;

  @Column({ type: 'varchar' })
  severity: 'low' | 'medium' | 'high' | 'critical';

  @Column({ type: 'varchar', nullable: true })
  field_involved: string | null;

  @Column({ type: 'text' })
  explanation: string;

  @Column({ type: 'text' })
  suggested_action: string;
}
