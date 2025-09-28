// entities/action.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('actions')
@Unique(['controller', 'action', 'method', 'path'])
export class ActionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  controller: string;

  @Column()
  action: string; // ví dụ: getUsers

  @Column()
  method: string;

  @Column()
  path: string;

  @Column({ nullable: true, default: '' })
  summary: string;
}
