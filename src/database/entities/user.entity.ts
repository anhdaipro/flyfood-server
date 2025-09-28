import { UserRole } from '@common/constant';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    username: string;

    @Column()
    password: string;

    @Column()
    hash_password: string;

    @Column({ unique: true, nullable: true })
    email: string;
    
    @Column({ type: 'boolean', default: false })
    is_active: boolean;   // true = active, false = inactive

    @Column({ enum: UserRole, default: UserRole.CUSTOMER })
    role_id: number;  // Role enum

    @Column({ type:'int4', default: 0 })
    company_id: number;  // Role enum
}