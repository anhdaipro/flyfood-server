import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'product_combo_map' })
export class ProductComboMapEntity {
  @ApiProperty({ description: 'Id tự sinh của bản ghi' })
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @ApiProperty({ description: 'Id sản phẩm combo (cha)' })
  @Column({ type: 'bigint', nullable: false })
  product_id: number;

  @ApiProperty({ description: 'Số lượng SKU trong combo' })
  @Column({ type: 'int', nullable: false })
  quantity: number;

  @ApiProperty({ description: 'Trạng thái (1 = hoạt động, 0 = không hoạt động)', default: 1 })
  @Column({ type: 'smallint', default: 1 })
  status: number;

  @ApiProperty({ description: 'Id biến thể sản phẩm (SKU con)' })
  @Column({ type: 'bigint', nullable: false })
  product_skus_id: number;
}
