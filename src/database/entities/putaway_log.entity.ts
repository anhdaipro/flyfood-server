import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger'

@Entity('putaway_logs')
export class PutawayLogEntity {
  @ApiProperty({ description: 'ID của mục phiếu nhập kho' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID phiếu nhập kho liên quan', default: 0 })
  @Column({ type: 'int', default: 0 })
  inbound_receipt_id: number;

  @ApiProperty({ description: 'ID kho liên quan', default: 0 })
  @Column({ type: 'int', default: 0 })
  warehouse_id: number;

  @ApiProperty({ description: 'ID sản phẩm', default: 0 })
  @Column({ type: 'int', default: 0 })
  product_id: number;

  @ApiProperty({ description: 'ID SKU của sản phẩm', default: 0 })
  @Column({ type: 'int', default: 0 })
  product_sku_id: number;

  @ApiProperty({ description: 'ID vị trí kho', default: 0 })
  @Column({ type: 'int', default: 0 })
  warehouse_location_id: number;

  @ApiProperty({ description: 'Số lượng nhập', type: Number })
  @Column({ type: 'numeric', precision: 18, scale: 3 })
  quantity: number;

  @ApiProperty({ description: 'ID đơn vị tính', default: 0 })
  @Column({ type: 'int', default: 0 })
  unit_id: number;

  @ApiProperty({ description: 'Id Mã lô hàng', maxLength: 100, nullable: true })
  @Column({ type: 'int', default: 0})
  batch_id: number;

  @ApiProperty({ description: 'Ngày hết hạn', type: String, nullable: true })
  @Column({ type: 'date', nullable: true })
  expiration_date: string;

  @ApiProperty({ description: 'ID nhân viên tạo mục phiếu', default: 0 })
  @Column({ default: 0 })
  employee_id: number;

}
