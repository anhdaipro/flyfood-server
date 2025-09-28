import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ProductEntity } from './product.entity';
import { ProductSkuEntity } from './product_sku.entity';
import { InventoryLocation } from './inventory_locations.entity';
import { EmployeeEntity } from './employee.entity';
import { UnitEntity } from './unit.entity';
import { CommonEntity } from './common.entity';

export enum PickingActionType {
  PICK = 0,
  RETURN = 1,
  ADJUST = 2,
}

export enum PickingStatus {
  PENDING = 1,
  COMPLETED = 2,
  CANCELLED = 3,
}

@Entity('picking_log')
export class PickingLogEntity extends CommonEntity{
 @ApiProperty({ description: 'ID log' })
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ApiProperty({ description: 'ID đơn hàng' })
  @Column({ type: 'int' })
  order_id: number;

  @ApiProperty({ description: 'ID sản phẩm' })
  @Column({ type: 'int' })
  product_id: number;

  @ApiProperty({ description: 'ID SKU sản phẩm' })
  @Column({ type: 'int' })
  product_sku_id: number;

  @ApiProperty({ description: 'ID vị trí kho' })
  @Column({ type: 'int' })
  location_id: number;

  @ApiProperty({ description: 'Số lượng lấy' })
  @Column({ type: 'numeric', precision: 20, scale: 2 })
  quantity: number;

  @ApiProperty({ description: 'ID nhân viên lấy hàng' })
  @Column({ type: 'int' })
  picked_by: number;

  @ApiProperty({ description: 'ID đơn vị tính' })
  @Column({ type: 'int' })
  unit_id: number;

  @ApiProperty({ description: 'Loại hành động (0: lấy, 1: trả,... )', default: 0 })
  @Column({ type: 'smallint', default: 0 })
  action_type: number;

  @ApiProperty({ description: 'Thời điểm lấy hàng', nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  picked_at: string;


  @ApiProperty({ description: 'ID batch', default: 0 })
  @Column({ type: 'int', default: 0 })
  batch_id: number;

  @ApiProperty({ description: 'Trạng thái', default: 1 })
  @Column({ type: 'smallint', default: 1, nullable: true })
  status: number;
}