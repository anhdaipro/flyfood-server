import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';

@Entity('batches')
export class BatchEntity  extends CommonEntity{
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: 'ID tự động tăng của lô hàng' })
  id: number;

  @Column({ name: 'product_id', nullable: false })
  @ApiProperty({ description: 'ID sản phẩm liên kết' })
  product_id: number;

  @Column({ name: 'product_sku_id', nullable: false })
  @ApiProperty({ description: 'ID SKU sản phẩm liên kết' })
  product_sku_id: number;

  @Column({ name: 'code_no', length: 50, unique: true, nullable: false })
  @ApiProperty({ description: 'Mã lô hàng (duy nhất)' })
  code_no: string;

  @Column({ name: 'expiration_date', type: 'date', nullable: true })
  @ApiProperty({ description: 'Ngày hết hạn' })
  expiration_date: string;

  @Column({ name: 'manufacture_date', type: 'date', nullable: true })
  @ApiProperty({ description: 'Ngày sản xuất' })
  manufacture_date: string;

  @Column({ name: 'received_date', type: 'timestamp', nullable: true })
  @ApiProperty({ description: 'Ngày nhận hàng' })
  received_date: string;

}