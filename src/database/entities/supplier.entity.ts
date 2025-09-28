import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { PurchaseOrder } from './purchase_order.entity';
import { CommonEntity } from './common.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('suppliers')
export class Supplier extends CommonEntity {
  @ApiProperty({ description: 'ID nhà cung cấp' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Tên nhà cung cấp' })
  @Column()
  name: string;

  @ApiProperty({ description: 'Số điện thoại' })
  @Column({ type:'varchar' })
  phone: string;

  @ApiProperty({ description: 'Email nhà cung cấp' })
  @Column({ type:'varchar' })
  email: string;

  @ApiProperty({ description: 'Địa chỉ' })
  @Column({ type: 'text', })
  address: string;

  @ApiPropertyOptional({ description: 'Website' })
  @Column({ nullable: true })
  web_url: string;

  @ApiProperty({ description: 'Trạng thái nhà cung cấp' })
  @Column({ default: 1 })
  status: number;

  @ApiPropertyOptional({ description: 'Mô tả nhà cung cấp' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: 'Thuế' })
  @Column({ type: 'varchar', default: '' })
  tax: string;

  @OneToMany(() => PurchaseOrder, po => po.supplier)
  purchaseOrders: PurchaseOrder[];
}