import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { CommonEntity } from './common.entity';
import { ProductEntity } from './product.entity';
import { ProductSkuEntity } from './product_sku.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity({ name: 'external_product_mappings' })
export class ExternalProductMappingEntity extends CommonEntity {
  @ApiProperty({ description: 'ID tự sinh của mapping' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID sản phẩm bên ngoài (external)' })
  @Column({ type: 'varchar', length: 255, name: 'external_product_id' })
  external_product_id: string;

  @ApiProperty({ description: 'Tên sản phẩm bên ngoài' })
  @Column({ type: 'varchar', length: 255, name: 'external_name' })
  external_name: string;

  @ApiProperty({ description: 'Thuộc tính của sản phẩm bên ngoài' })
  @Column({ type: 'jsonb', name: 'attributes' })
  attributes: string;

  @ApiProperty({ description: 'ID sản phẩm nội bộ' })
  @Column({ type: 'int', name: 'product_id' })
  product_id: number;

  @ApiProperty({ description: 'Thông tin sản phẩm nội bộ' })
  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @ApiProperty({ description: 'ID SKU sản phẩm nội bộ (nếu có)' })
  @Column({ type: 'int', name: 'product_sku_id' })
  product_sku_id: number;

  @ApiPropertyOptional({ description: 'Thông tin SKU sản phẩm nội bộ (nếu có)' })
  @ManyToOne(() => ProductSkuEntity)
  @JoinColumn({ name: 'product_sku_id' })
  sku: ProductSkuEntity;

  @ApiProperty({ description: 'Nguồn dữ liệu sản phẩm bên ngoài, ví dụ: "shopee", "lazada"' })
  @Column({ type: 'varchar', length: 50, name: 'source' })
  source: string;
}
