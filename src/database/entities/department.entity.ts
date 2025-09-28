import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { DepartmentStatus } from '@common/constant/department';
import { CommonEntity } from './common.entity';

@Entity('departments')
export class DepartmentEntity extends CommonEntity{
  @PrimaryGeneratedColumn({ type: 'bigint' })
  @ApiProperty({ description: 'ID tự động tăng của phòng ban' })
  id: number;

  @Column({ name: 'branch_id', type: 'bigint', nullable: false })
  @ApiProperty({ description: 'ID chi nhánh', example: 1 })
  branch_id: number;

  @Column({ name: 'name', length: 255, nullable: false })
  @ApiProperty({ description: 'Tên phòng ban', example: 'Phòng Kế toán' })
  name: string;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({ description: 'Mô tả phòng ban', example: 'Phòng Kế toán chịu trách nhiệm quản lý tài chính', required: false })
  description?: string;

  @Column({ name: 'status', type: 'smallint', default: DepartmentStatus.ACTIVE, nullable: true })
  @ApiProperty({ 
    description: 'Trạng thái phòng ban', 
    enum: DepartmentStatus,
    example: DepartmentStatus.ACTIVE 
  })
  status: DepartmentStatus;

  branch: any
}