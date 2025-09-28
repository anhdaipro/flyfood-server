import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';
import { CommonEntity } from './common.entity';
import { PRODUCT_STATUS } from '@common/constant/product';

@Entity({ name: 'products' })
export class ProductEntity extends CommonEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', name: 'category_id' })
  category_id: number;

  @Column({ type: 'varchar', length: 255, name: 'category_path' })
  category_path: string;

  @Column({ type: 'int', name: 'base_unit_id' })
  base_unit_id: number;

  @Column({ type: 'varchar', length: 255 })
  code: string;

  @Column({ type: 'varchar', length: 255, name: 'name' })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  images?: string;

  @Column({ type: 'numeric', precision: 20, scale: 2, name: 'price_min' })
  price_min: number;

  @Column({ type: 'numeric', precision: 20, scale: 2, name: 'price_max' })
  price_max: number;

  @Column({ type: 'smallint', default: PRODUCT_STATUS.ACTIVE })
  status: PRODUCT_STATUS;

  @Column({ type: 'varchar', length: 255, name: 'normalized_value' })
  normalized_value: string;

  @Column({ type: 'smallint', name: 'is_combo', default: 0 })
  is_combo: number;

  @Column({ type: 'text', name: 'images_mobile', nullable: true })
  images_mobile?: string;

  @Column({ type: 'text', name: 'short_description' })
  short_description: string;

  @Column({ type: 'smallint', name: 'type', default: 0 })
  type: number;

   @Column({ type: 'int4', name: 'branch_id', default: 0 })
  branch_id: number;
}
