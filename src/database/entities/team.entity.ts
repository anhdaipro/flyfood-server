import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';

@Entity('teams')
export class TeamEntity extends CommonEntity {
  @ApiProperty({ description: 'ID team' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Tên team' })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ description: 'Mô tả team', required: false })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ description: 'Trạng thái team (1=active, 0=inactive)', default: 1 })
  @Column({ type: 'smallint', default: 1 })
  status: number;

  @ApiProperty({ description: 'ID phòng ban liên kết', default: 0 })
  @Column({ type: 'int', default: 0 })
  department_id: number;
}
