import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('purchase_order_items')
export class PurchaseOrderItem extends CommonEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Id người tạo' })
  @Column({ type: 'int8' })
  created_by: number;

  @Column()
  purchase_order_id: number;
  
  @Column({ type: 'bigint', name: 'product_id', default: 0 })
  product_id: number;

  @Column({ type: 'bigint', name: 'product_sku_id', default: 0 })
  product_sku_id: number;

  @Column({ type: 'int', name: 'unit_id' })
  unit_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({ type: 'int', default: 0})
  price: number;

  @Column({ type: 'int', default: 0})
  total: number;

  @Column({ type: 'date', name: 'order_date', default: () => 'CURRENT_DATE' })
  order_date: string;

  @Column({ type: 'date', name: 'received_date', nullable: true })
  received_date?: string;
}