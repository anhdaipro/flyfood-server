// src/material-issues/entities/material-issue.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CommonEntity } from './common.entity';

@Entity('material_issues')
export class MaterialIssueEntity extends CommonEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  team_id: number;

  @Column()
  material_id: number;

  @Column({ nullable: true })
  material_variant_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantity_issued: number;

  @Column({ nullable: true })
  product_sku_id: number;

  @Column({ default: 0 })
  status: number; // 0: Chưa nhận, 1: Nhận đủ

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  issued_at: string;

}