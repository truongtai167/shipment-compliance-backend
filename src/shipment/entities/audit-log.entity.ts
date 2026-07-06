import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Shipment } from './shipment.entity';

@Entity()
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Shipment, (shipment) => shipment.auditLogs, {
    onDelete: 'CASCADE',
  })
  shipment: Shipment;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  timestamp: Date;

  @Column({ type: 'varchar' })
  action: string;

  @Column({ type: 'varchar' })
  actor: string;

  @Column({ type: 'text', nullable: true })
  details: string | null; // JSON-stringified details
}
