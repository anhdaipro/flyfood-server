import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { DeliveryEntity } from './delivery.entity';
import { CommonEntity } from './common.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmployeeRole, EmployeeStatus } from '@common/constant/employee';

@Entity('employees')
export class EmployeeEntity extends CommonEntity {
  @ApiProperty({ description: 'ID tự sinh của nhân viên' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Tên nhân viên' })
  @Column()
  name: string;

  @ApiProperty({ description: 'Email nhân viên' })
  @Column()
  email: string;

  @ApiProperty({ 
    description: 'Vai trò nhân viên', 
    enum: EmployeeRole,
    example: EmployeeRole.CHEF 
  })
  @Column({ type: 'int', default: 0 })
  role_id: number;

  @ApiProperty({ 
    description: 'Trạng thái', 
    enum: EmployeeRole,
    example: EmployeeStatus.NEW 
  })
  @Column({ type: 'int4', default: EmployeeStatus.NEW })
  status: number;

  @ApiProperty({ 
    description: 'phòng ban', 
    enum: EmployeeRole,
    example: EmployeeRole.CHEF 
  })
  @Column({ type: 'int', default: 0 })
  department_id: number;
  
  @ApiPropertyOptional({ description: 'Các đơn giao do nhân viên đảm nhiệm (nếu role là shipper)' })
  @OneToMany(() => DeliveryEntity, (delivery) => delivery.shipper)
  deliveries: DeliveryEntity[];

  @ApiProperty({ description: 'ID user liên kết với hệ thống', default: 0 })
  @Column({ type: 'int', default: 0 })
  user_id: number;
}