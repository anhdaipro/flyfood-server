import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { GoodsIssueItemEntity } from './goods_issue_items.entity';

@Entity('goods_issues')
export class GoodsIssueEntity extends CommonEntity{
  @ApiProperty({ description: 'ID phiếu xuất kho' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Mã phiếu xuất kho' })
  @Column({ type: 'varchar', length: 50, unique: true })
  code_no: string;

  @ApiProperty({ description: 'ID kho' })
  @Column({ type: 'bigint' })
  warehouse_id: number;

  @ApiProperty({ description: 'ID nhân viên', default: 0 })
  @Column({ type: 'int', default: 0 })
  employee_id: number;

  @ApiProperty({ description: 'Ngày xuất kho', type: String })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  issue_date: string;

  @ApiProperty({ description: 'Trạng thái', default: 0 })
  @Column({ type: 'smallint', default: 0 })
  status: number;

  @ApiProperty({ description: 'Ghi chú', default:'' })
  @Column({ type: 'text', default: '' })
  note: string;

  @OneToMany(() => GoodsIssueItemEntity, item => item.issue, { cascade: true })
  items: GoodsIssueItemEntity[];
}
