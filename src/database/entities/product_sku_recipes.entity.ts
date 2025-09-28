import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';

@Entity({ name: 'product_sku_recipes' })
export class ProductSkuRecipeEntity extends CommonEntity{
  @ApiProperty({ description: 'ID công thức SKU', type: String })
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @ApiProperty({ description: 'ID SKU sản phẩm' })
  @Column({ type: 'bigint', name: 'product_sku_id' })
  product_sku_id: number;

  @ApiProperty({ description: 'ID SKU nguyên liệu' })
  @Column({ type: 'bigint', name: 'ingredient_sku_id' })
  ingredient_sku_id: number;

  @ApiProperty({ description: 'ID nguyên liệu' })
  @Column({ type: 'bigint', name: 'ingredient_id' })
  ingredient_id: number;

  @ApiProperty({ description: 'Số lượng', type: Number })
  @Column({ type: 'numeric', precision: 20, scale: 2 })
  quantity: number;

  @ApiProperty({ description: 'ID đơn vị tính' })
  @Column({ type: 'int', name: 'unit_id' })
  unit_id: number;

}
