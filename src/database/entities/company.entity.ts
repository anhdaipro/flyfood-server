import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CommonEntity } from './common.entity';

@Entity('companies')
export class CompanyEntity extends CommonEntity {
  @ApiProperty({ description: 'ID tự sinh của công ty' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Tên đăng nhập công ty' })
  @Column({ length: 255 })
  identifier_name: string;

  @ApiProperty({ description: 'Tên công ty' })
  @Column({ length: 255 })
  name: string;

  @ApiProperty({ description: 'Số điện thoại công ty' })
  @Column({ length: 255 })
  phone: string;

  @ApiProperty({ description: 'Địa chỉ email công ty' })
  @Column({ type: 'text', default: '' })
  email: string;

  @ApiProperty({ description: 'Địa chỉ công ty' })
  @Column({ type: 'text', default: '' })
  address: string;

  @ApiProperty({ description: 'Trang web công ty' })
  @Column({ length: 255, default: '' })
  website: string;

  @ApiProperty({ description: 'Logo công ty', required: false })
  @Column({ type: 'text', nullable: true })
  logo: string;

  @ApiProperty({ description: 'Trạng thái công ty', default: 1 })
  @Column({ type: 'smallint', default: 1 })
  status: number;

  @ApiProperty({ description: 'Mã số thuế công ty' })
  @Column({ type: 'text', default: '' })
  tax_code: string;

}
