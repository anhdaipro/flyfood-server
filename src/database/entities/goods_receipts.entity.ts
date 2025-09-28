// receipts.entity.ts
import { Entity, PrimaryGeneratedColumn, Column} from 'typeorm';

import { ApiProperty } from '@nestjs/swagger';


@Entity('goods_receipts')
export class GoodsReceipt {
  @ApiProperty({ description: 'ID đơn nhập hàng' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Mã số đơn nhập hàng G + 10 ký tự' })
  @Column({ unique: true })
  code_no: string;

  @ApiProperty({ description: 'ID Đơn mua liên quan, nếu có' })
  @Column({ name: 'purchase_order_id' })
  purchase_order_id: number;
  @ApiProperty({ description: 'ID Kho nhập hàng'})
  @Column()
  warehouse_id: number;

  @ApiProperty({ description: 'Ngày nhập hàng' })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  receipt_date: string;

  @ApiProperty({ description: 'Trạng thái đơn nhập hàng' })
  @Column({ type: 'smallint', default: 0 }) // 0=pending,1=completed,2=cancelled
  status: number;

  @ApiProperty({ description: 'Tổng tiền của đơn nhập hàng' })
  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  total_amount: number;
}
