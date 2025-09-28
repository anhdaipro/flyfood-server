import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Supplier } from './supplier.entity';
import { ApiProperty } from '@nestjs/swagger';

export enum PurchaseOrderStatus {
  PENDING = 0,   // mới tạo, chưa xác nhận
  ORDERED = 1,   // đã gửi đơn tới NCC
  RECEIVED = 2,  // đã nhận hàng
  CANCELLED = 3, // đã hủy
  PARTIALLY_RECEIVED = 4, // mở rộng nếu thiếu hàng
  OVER_RECEIVED = 5       // mở rộng nếu dư hàng
}

export enum PaymentStatus {
  UNPAID = 0,    // chưa thanh toán
  PARTIAL = 1,   // thanh toán một phần
  PAID = 2,      // đã thanh toán đủ
}

@Entity('purchase_orders')
export class PurchaseOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Id người tạo' })
  @Column({ type: 'int8' })
  created_by: number;

  @ApiProperty({ description: 'Mã đơn hàng tự sinh, PO + 10 ký tự' })
  @Column({ unique: true })
  code_no: string;
  
  @Column({ type: 'int4'})
  supplier_id: number;
  
  @ManyToOne(() => Supplier, (supplier) => supplier.purchaseOrders, { nullable: true })
  supplier: Supplier;

  @Column({ type: 'smallint', default: PurchaseOrderStatus.PENDING })
  status: PurchaseOrderStatus;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  order_date: string;

  @Column({ type: 'timestamp', nullable: true })
  received_date: string;
  
  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 })
  total_amount: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 })
  outstanding_amount: number;

  @Column({ type: 'smallint', default: PaymentStatus.UNPAID })
  payment_status: PaymentStatus;
}