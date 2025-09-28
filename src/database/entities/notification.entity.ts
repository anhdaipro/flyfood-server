import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from './user.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  user: User;

  @Column()
  type: string; // ORDER, INVENTORY, PRODUCTION, DELIVERY, PAYMENT

  @Column({ type: 'text' })
  message: string;

  @Column({ default: 'unread' })
  status: string; // unread, read

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;
}