import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { BranchEntity } from './branch.entity';
import { CommonEntity } from './common.entity';
export enum WarehouseType {
  MAIN = 'main',
  BRANCH = 'branch',
  TEMP = 'temp',
}
@Entity('warehouses')

export class WarehouseEntity extends CommonEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', name: 'branch_id' })
  branch_id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'enum',enum: WarehouseType,
  default: WarehouseType.BRANCH, })
  type: string;

}
