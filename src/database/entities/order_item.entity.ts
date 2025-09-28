import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Order } from './order.entity';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
@Entity('order_items')
export class OrderItemEntity extends CommonEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  order: Order;

  @ApiProperty({ description: 'Id đơn hàng' })
  @Column({ default: 0, type: 'int'})
  order_id: number;

  @ApiProperty({ description: 'Id thương hiệu' })
  @Column({ default: 0, type: 'int'})
  brand_id: number;

  @ApiProperty({ description: 'Trạng thái' })
  @Column({ default: 0, type: 'int2'})
  status: number;

  // Thêm product_id
  @Column({ name: 'product_id', type: 'int' })
  product_id: number;

  // Thêm product_sku_id
  @Column({ name: 'product_sku_id',type:'int' })
  product_sku_id: number;

  @Column()
  quantity: number;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int', precision: 10, scale: 2 })
  total_amount: number;

  @Column({ type: 'int', precision: 10, scale: 2 })
  total_discount: number;

  @Column({ type: 'int', precision: 10, scale: 2, nullable: true })
  subtotal: number;

}