import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'attribute_options' })
export class AttributeOptionEntity extends CommonEntity{
  @ApiProperty({ description: 'ID tự sinh của option' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID của attribute liên quan' })
  @Column({ type: 'int', name: 'attribute_id' })
  attribute_id: number;

  @ApiProperty({ description: 'Tên của option' })
  @Column({ type: 'varchar', length: 255, name: 'name' })
  name: string;

  @ApiProperty({ description: 'Id công ty', default: 0 })
  @Column({ type: 'int4', name: 'company_id', default: 0 })
  company_id: number;

  @ApiProperty({ description: 'Giá trị của option (nếu có)' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  value: string;
  
  @ApiProperty({ description: 'Trạng thái của option, 0 = inactive, 1 = active', default: 0 })
  @Column({ type: 'smallint', default: 0 })
  status: number;

  @ApiProperty({ description: 'Thứ tự hiển thị', default: 1 })
  @Column({ type: 'int4', default: 1 })
  display_order: number;
}
