import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { OrderItemEntity } from './order_item.entity';
import { DeliveryEntity } from './delivery.entity';
import { Payment } from './payment.entity';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('orders')
export class Order extends CommonEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Id thương hiệu' })
  @Column({ default: 0, type: 'int'})
  brand_id: number;

  @ApiProperty({ description: 'Mã đơn hàng tự sinh, PO + 10 ký tự' })
  @Column({ unique: true })
  code_no: string;

  @Column({ nullable: true })
  external_id: string;

  @Column()
  order_external_id: string;

  @Column({ nullable: true })
  source: string;

  @Column({ nullable: true })
  source_channel_id: string;

  @Column({ nullable: true })
  customer_name: string;

  @Column({ nullable: true })
  customer_phone: string;

  @Column({ nullable: true })
  delivery_type: string;

  @Column({ type: 'text', nullable: true })
  delivery_address: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  delivery_latitude: number;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true })
  delivery_longitude: number;

  @Column({ type: 'text', nullable: true })
  delivery_note: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, nullable: true })
  subtotal: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 })
  total_discount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tax: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  delivery_fee: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, nullable: true })
  total_amount: number;

  @Column({ default: 'VND' })
  currency: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'jsonb', nullable: true })
  meta: any;

  @Column({ type: 'smallint', default: 0 })
  status: number;

  @OneToMany(() => OrderItemEntity, (item) => item.order, { cascade: true })
  items: OrderItemEntity[];

  @OneToMany(() => DeliveryEntity, (delivery) => delivery.order)
  deliveries: DeliveryEntity[];

  @OneToMany(() => Payment, (payment) => payment.order)
  payments: Payment[];

  @Column({  default: 0 })
  production_status: number;
}