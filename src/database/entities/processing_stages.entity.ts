import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ProductEntity } from './product.entity';
import { ProductSkuEntity } from './product_sku.entity';

@Entity('processing_stages')
export class ProcessingStageEntity {
  @ApiProperty({ description: 'ID giai đoạn xử lý' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID sản phẩm liên quan' })
  @Column()
  product_id: number;

  @ApiProperty({ description: 'ID SKU sản phẩm liên quan' })
  @Column()
  product_sku_id: number;

  @ApiProperty({ description: 'Tên giai đoạn xử lý', maxLength: 255 })
  @Column({ type: 'varchar', length: 255 })
  stage_name: string;

  @ApiProperty({ description: 'Thứ tự giai đoạn trong quy trình' })
  @Column()
  stage_order: number;

  @ApiProperty({ description: 'ID đội thực hiện (nullable)', nullable: true })
  @Column({ nullable: true })
  team_id: number;

}
