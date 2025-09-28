import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { CommonEntity } from './common.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity({ name: 'categories' })
export class CategoryEntity extends CommonEntity {
  @ApiProperty({ description: 'ID tự sinh của danh mục' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Tên danh mục' })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ description: 'Code' })
  @Column({ type: 'varchar', length: 255 })
  code: string;

  @ApiProperty({ description: '' })
  @Column({ type: 'varchar', length: 255,})
  normalized_value: string;

  @ApiProperty({ description: '' })
  @Column({ type: 'varchar', length: 255,})
  path: string;

  @ApiPropertyOptional({ description: 'Mô tả danh mục' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiPropertyOptional({ description: 'ID danh mục cha (nếu có)' })
  @Column({ type: 'int', name: 'parent_id', nullable: true })
  parent_id?: number;

  @ApiProperty({ description: 'ID chi nhánh' })
  @Column({ type: 'int', name: 'branch_id' })
  branch_id: number;

  @ApiPropertyOptional({ description: 'Danh mục cha' })
  @ManyToOne(() => CategoryEntity, (category) => category.children, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'parent_id' })
  parent?: CategoryEntity;

  @ApiPropertyOptional({ description: 'Danh mục con' })
  @OneToMany(() => CategoryEntity, (category) => category.parent)
  children: CategoryEntity[];

  @ApiProperty({ description: 'Trạng thái danh mục, 0 = inactive, 1 = active', default: 0 })
  @Column({ type: 'smallint', default: 0 })
  status: number;
}