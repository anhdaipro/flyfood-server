import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ATTRIBUTE_STATUS } from '@common/constant/attribute';
import { BOOLEAN } from '@common/constant';
@Entity({ name: 'attributes' })
export class AttributeEntity extends CommonEntity{
  @ApiProperty({ description: 'ID tự sinh của attribute' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Tên của attribute' })
  @Column({ type: 'varchar', length: 255, name: 'name' })
  name: string;

  @ApiProperty({ description: 'Loại attribute, 0 = mặc định, 1 = kiểu khác', default: 0 })
  @Column({ type: 'smallint', name: 'type', default: 0 })
  type: number;

  @ApiProperty({ description: 'Id chi nhánh', default: 0 })
  @Column({ type: 'int4', name: 'branch_id', default: 0 })
  branch_id: number;

  @ApiProperty({
    type: Number,
    description: 'Trạng thái: 0-inactive, 1-active, 2-deleted',
    example: ATTRIBUTE_STATUS.ACTIVE,
    enum: ATTRIBUTE_STATUS,
  })
  @Column({
    type: 'enum',       // đây là enum
    enum: ATTRIBUTE_STATUS,
    default: ATTRIBUTE_STATUS.ACTIVE,
    comment: 'Trạng thái: 0-inactive, 1-active, 2-deleted',
  })
  status: ATTRIBUTE_STATUS;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({ description: 'Mô tả chi nhánh', example: 'Chi nhánh chính tại Hà Nội', required: false })
  description?: string;

  @Column({ type: 'int2', default: BOOLEAN.FALSE })
  @ApiProperty({enum: BOOLEAN, description: 'Có được lọc hay không', example: BOOLEAN.FALSE, required: false , default: BOOLEAN.FALSE})
  is_filterable: BOOLEAN

  
  @Column({ type: 'text', nullable: true })
  normalized_value: string
}
