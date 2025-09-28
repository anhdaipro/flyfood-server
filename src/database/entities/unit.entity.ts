import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'units' })
export class UnitEntity extends CommonEntity{
  @ApiProperty({ description: 'ID đơn vị tính' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Mã đơn vị tính' })
  @Column({ type: 'varchar', length: 50 })
  code: string;

  @ApiProperty({ description: 'Tên đơn vị tính' })
  @Column({ type: 'varchar', length: 100, name: 'name' })
  name: string;

}
