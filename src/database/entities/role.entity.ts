// entities/role.entity.ts
import { ApiProperty } from '@nestjs/swagger';
import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('roles')
@Unique(['name'])
export class RoleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Tên vai trò', example: 'admin' })
  @Column()
  name: string;

  @ApiProperty({ description: 'Mô tả vai trò', required: false, example: 'Quản trị viên hệ thống' })
  @Column({ nullable: true })
  description: string;
}
