// entities/role-permission.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('role_permissions')
@Unique(['role_id', 'action_id'])
export class RolePermissionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  role_id: number;

  @Column()
  action_id: number;
}
