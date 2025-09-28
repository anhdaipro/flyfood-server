// src/branches/entities/branch.entity.ts
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';
import { BranchStatus } from '@common/constant/branch';

@Entity('branches')
export class BranchEntity extends CommonEntity{
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: 'ID tự động tăng của chi nhánh' })
  id: number;

  @Column({ name: 'name', length: 100, nullable: false })
  @ApiProperty({ description: 'Tên chi nhánh', example: 'Chi nhánh Hà Nội' })
  name: string;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({ description: 'Địa chỉ chi nhánh', example: '123 Đường ABC, Hà Nội', required: false })
  address?: string;

  @Column({ name: 'status', type: 'int', default: BranchStatus.INACTIVE, nullable: true })
  @ApiProperty({ 
    description: 'Trạng thái chi nhánh', 
    enum: BranchStatus,
    example: BranchStatus.ACTIVE 
  })
  status: BranchStatus;

  @Column({ name: 'phone', length: 55, default: '', nullable: true })
  @ApiProperty({ description: 'Số điện thoại', example: '+84 123 456 789', required: false })
  phone?: string;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({ description: 'Mô tả chi nhánh', example: 'Chi nhánh chính tại Hà Nội', required: false })
  description?: string;

}