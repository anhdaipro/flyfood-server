import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';
import { CommonEntity } from './common.entity';

@Entity('inventory')
export class Inventory extends CommonEntity{
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({  })
  product_id: number;
  
  @Column({ })
  product_sku_id: number;

  @Column({ type: 'smallint', default: 0 })
  product_type: number;

  @Column({ name: 'unit_id' })
  unit_id: number;

  @Column({ name: 'branch_id' })
  branch_id: number;

  @Column({ name: 'warehouse_id' })
  warehouse_id: number;

  @Column({ type: 'numeric', precision: 20, scale: 2, default: 0 })
  quantity: number;

  @Column({ type: 'numeric', precision: 20, scale: 2, default: 0 })
  commit_quantity: number;
}
