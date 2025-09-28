// receipt-item.entity.ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('goods_receipt_items')
export class GoodsReceiptItem extends CommonEntity{
    @ApiProperty({ description: 'ID chi tiết đơn nhập hàng' })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ description: 'Đơn nhập hàng liên quan' })
    @Column({ name: 'receipt_id' })
    receipt_id: number;

    @ApiProperty({ description: 'Sản phẩm'})
    @Column()
    product_id: number;

    @ApiProperty({ description: 'SKU sản phẩm'})
    @Column()
    product_sku_id: number;

    @ApiProperty({ description: 'Số lượng đã nhận' })
    @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
    received_qty: number;

    @ApiProperty({ description: 'Số lượng đã đưa lên kệ' })
    @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
    inbound_qty: number;

    @ApiProperty({ description: 'Số lượng đơn hàng' })
    @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
    ordered_qty: number;

    @ApiProperty({ description: 'Số lượng chênh lệch' })
    @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
    diff_qty: number;

    @ApiProperty({ description: 'Đơn vị tính' })
    @Column()
    unit_id: number;
}
