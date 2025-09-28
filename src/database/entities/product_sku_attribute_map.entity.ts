import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductEntity } from './product.entity';
import { ProductSkuEntity } from './product_sku.entity';
import { CommonEntity } from './common.entity';

@Entity({ name: 'product_sku_attribute_maps' })
export class ProductSkuAttributeMapEntity extends CommonEntity{
  @ApiProperty({ description: 'ID tự sinh của bản ghi' })
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ApiProperty({ description: 'ID SKU sản phẩm' })
  @Column({ type: 'bigint', name: 'product_sku_id' })
  product_sku_id: number;

  @ApiProperty({ description: 'Thông tin SKU sản phẩm' })
  @ManyToOne(() => ProductSkuEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_sku_id' })
  sku: ProductSkuEntity;

  @ApiProperty({ description: 'ID sản phẩm cha' })
  @Column({ type: 'bigint', name: 'product_id' })
  product_id: number;

  @ApiProperty({ description: 'Thông tin sản phẩm' })
  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @ApiProperty({ description: 'ID thuộc tính' })
  @Column({ type: 'int', name: 'attribute_id' })
  attribute_id: number;

  @ApiPropertyOptional({ description: 'ID tùy chọn thuộc tính (nếu có)' })
  @Column({ type: 'int', name: 'attribute_option_id', default: 0 })
  attribute_option_id: number;

  @ApiPropertyOptional({ description: 'Giá trị của thuộc tính' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  value?: string;

  @ApiPropertyOptional({ description: 'Tên hiển thị của thuộc tính (nếu có)' })
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'name' })
  name?: string;
}
