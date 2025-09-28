import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('user_permissions')
@Unique(['user_id', 'action_id'])
export class UserPermissionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @Column()
  action_id: number;
}