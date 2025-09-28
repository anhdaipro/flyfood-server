// src/team-transfers/entities/team-transfer.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CommonEntity } from './common.entity';
@Entity('team_transfers')
export class TeamTransferEntity extends CommonEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  order_item_id: number;

  @Column()
  from_team_id: number;

  @Column()
  to_team_id: number;

  @Column()
  product_sku_id: number;

  @Column()
  quantity_transferred: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  transferred_at: string;

 
}