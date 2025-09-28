import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductEntity } from './product.entity';
import { CommonEntity } from './common.entity';
import { ProductSkuAttributeMapEntity } from './product_sku_attribute_map.entity';

@Entity({ name: 'product_skus' })
export class ProductSkuEntity extends CommonEntity{
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;  // dùng string để tránh overflow với bigserial

  @Column({ type: 'int', name: 'branch_id', default: 0 })
  branch_id: number;

  @Column({ type: 'bigint', name: 'product_id' })
  product_id: number;

  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @Column({ type: 'varchar', length: 255 })
  sku: string;

  product_sku_attribute_maps: ProductSkuAttributeMapEntity[];

  @Column({ type: 'numeric', precision: 20, scale: 0 })
  price: number;

  @Column({ type: 'text', nullable: true })
  images?: string;

  @Column({ type: 'smallint', default: 1 })
  status: number;

  @Column({ type: 'smallint', default: 0 })
  is_default: number;

  @Column({ type: 'real', default: 0 })
  weight: number;

  @Column({ type: 'real', name: 'dimension_length', default: 0 })
  dimension_length: number;

  @Column({ type: 'real', name: 'dimension_width', default: 0 })
  dimension_width: number;

  @Column({ type: 'real', name: 'dimension_height', default: 0 })
  dimension_height: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  discount_percent: number;

  @Column({ type: 'numeric', precision: 20, default: 0 })
  discount_amount: number;

  @Column({ type: 'numeric', precision: 20, default: 0 })
  total_amount: number;

  @Column({ type: 'smallint', default: 0 })
  is_gift: number;
}
