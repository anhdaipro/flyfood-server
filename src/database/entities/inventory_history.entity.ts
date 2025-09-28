import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';

@Entity({ name: 'inventory_history' })
export class InventoryHistory extends CommonEntity{
  @ApiProperty({ description: 'ID tự sinh của bản ghi' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID kho hàng liên quan' })
  @Column({ type: 'int', name: 'inventory_id' })
  inventory_id: number;

  @ApiProperty({ description: 'ID SKU sản phẩm' })
  @Column({ type: 'int', name: 'sku_id' })
  product_sku_id: number;

  @ApiProperty({ description: 'ID kho vật lý' })
  @Column({ type: 'int', name: 'warehouse_id' })
  warehouse_id: number;

  @ApiProperty({ description: 'ID vị trí trong kho' })
  @Column({ type: 'int', name: 'warehouse_location_id' })
  warehouse_location_id: number;

  @ApiProperty({ description: 'Loại thay đổi (ví dụ: nhập, xuất, điều chỉnh)', default: 0 })
  @Column({ type: 'smallint', name: 'change_type', default: 0 })
  change_type: number;

  @ApiProperty({ description: 'Số lượng thay đổi' })
  @Column({ type: 'int', name: 'quantity_change' })
  quantity_change: number;

  @ApiProperty({ description: 'Số lượng cũ trước khi thay đổi' })
  @Column({ type: 'int', name: 'old_quantity' })
  old_quantity: number;

  @ApiProperty({ description: 'Số lượng mới sau khi thay đổi' })
  @Column({ type: 'int', name: 'new_quantity' })
  new_quantity: number;

  @ApiPropertyOptional({ description: 'ID tham chiếu (nếu có)' })
  @Column({ type: 'int', name: 'reference_id', nullable: true })
  reference_id?: number;

  @ApiProperty({ description: 'Loại tham chiếu', default: 0 })
  @Column({ type: 'smallint', name: 'reference_type', default: 0 })
  reference_type: number;

  @ApiPropertyOptional({ description: 'Ghi chú về thay đổi' })
  @Column({ type: 'text', nullable: true })
  note?: string;

  @ApiPropertyOptional({ description: 'ID người tạo' })
  @Column({ type: 'int', name: 'created_by', nullable: true })
  created_by?: number;

}
