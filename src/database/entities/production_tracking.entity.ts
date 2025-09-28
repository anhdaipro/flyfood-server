import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';

@Entity('production_tracking')
export class ProductionTrackingEntity extends CommonEntity{
  @ApiProperty({ description: 'ID của bản ghi tracking' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID của order item liên quan' })
  @Column()
  order_item_id: number;

  @ApiProperty({ description: 'Số lượng hoàn thành' })
  @Column({ default: 0 })
  quantity_completed: number;

  @ApiProperty({ description: 'ID của giai đoạn xử lý liên quan' })
  @Column()
  processing_stage_id: number;

  @ApiProperty({ description: 'Trạng thái (0: pending, 1: in-progress, 2: done)', default: 0 })
  @Column({ type: 'smallint', default: 0 })
  status: number;

  @ApiProperty({ description: 'Thời gian bắt đầu giai đoạn', type: String, nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  started_at: string;

  @ApiProperty({ description: 'Thời gian kết thúc giai đoạn', type: String, nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  finished_at?: string;

}
