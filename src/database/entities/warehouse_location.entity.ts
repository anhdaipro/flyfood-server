import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('warehouse_locations')
export class WarehouseLocation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  warehouse_id: number;

  @Column({ unique: true })
  code: string; // e.g., 'SP-01-01-01'

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  type: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  capacity: number;

  @Column({ nullable: true })
  barcode: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;
}