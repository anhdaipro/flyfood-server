import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty } from '@nestjs/swagger';


@Entity('materials_conversion')
export class MaterialsConversionEntity extends CommonEntity{
  @ApiProperty({ description: 'ID chuyển đổi' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID sản phẩm' })
  @Column({ name: 'product_id', type: 'int' })
  product_id: number;

  @ApiProperty({ description: 'ID đơn vị gốc' })
  @Column({ name: 'from_unit_id', type: 'int' })
  from_unit_id: number;

  @ApiProperty({ description: 'ID đơn vị đích' })
  @Column({ name: 'to_unit_id', type: 'int' })
  to_unit_id: number;

  @ApiProperty({ description: 'Hệ số chuyển đổi', type: Number })
  @Column({ type: 'numeric', precision: 10, scale: 4 })
  factor: number;
}
