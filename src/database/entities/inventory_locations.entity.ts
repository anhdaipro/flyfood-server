import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UnitEntity } from './unit.entity';
import { CommonEntity } from './common.entity';

@Entity('inventory')
export class InventoryLocation extends CommonEntity{
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({  })
  product_id: number;
  
  @Column({ })
  product_sku_id: number;

  @Column({ type: 'smallint', default: 2 })
  product_type: number;

  @ManyToOne(() => UnitEntity)
  @JoinColumn({ name: 'unit_id' })
  unit: UnitEntity;

  @Column({ name: 'warehouse_id' })
  warehouse_id: number;

  @Column({ name: 'warehouse_location_id' })
  warehouse_location_id: number;

  @Column({ name: 'batch_id' })
  batch_id: number;

  @Column({ type: 'numeric', precision: 20, scale: 2, default: 0 })
  quantity: string;

  @Column({ type: 'numeric', precision: 20, scale: 2, default: 0 })
  commit_quantity: string;
}
