import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { GoodsIssueEntity } from './goods_issues.entity';
import { CommonEntity } from './common.entity';

@Entity('goods_issue_items')
export class GoodsIssueItemEntity extends CommonEntity{
  @ApiProperty({ description: 'ID chi tiết phiếu xuất kho' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID kho' })
  @Column({ type: 'bigint' })
  warehouse_id: number;

  @ApiProperty({ description: 'ID nhân viên', required: true })
  @Column({ type: 'int', default: 0 })
  employee_id: number;

  @ApiProperty({ description: 'ID phiếu xuất kho' })
  @Column({ type: 'int' })
  issue_id: number;

  @ManyToOne(() => GoodsIssueEntity, issue => issue.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'issue_id' })
  issue: GoodsIssueEntity;

  @ApiProperty({ description: 'ID sản phẩm' })
  @Column({ type: 'bigint' })
  product_id: number;

  @ApiProperty({ description: 'ID SKU sản phẩm', required: true })
  @Column({ type: 'bigint',default: 0 })
  product_sku_id: number;

  @ApiProperty({ description: 'ID đơn vị tính' })
  @Column({ type: 'int' })
  unit_id: number;

  @ApiProperty({ description: 'Số lượng' })
  @Column({ type: 'numeric', precision: 20, scale: 2 })
  quantity: number;

}
