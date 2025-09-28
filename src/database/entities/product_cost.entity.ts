// src/product-costs/entities/product-cost.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ProductSkuEntity } from './product_sku.entity';
import { CommonEntity } from './common.entity';

@Entity('product_costs')
export class ProductCostEntity extends CommonEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  product_sku_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  material_cost: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  labor_cost: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total_cost: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  calculated_at: string;

}