import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { User } from '@database/entities/user.entity';
import { UserRole } from '@common/constant';

@Injectable()
export class UsersRepository extends Repository<User> {
  constructor(readonly dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  // Ví dụ custom method
  async findByUsername(username: string): Promise<User | null> {
    return this.findOne({ where: { username } });
  }

  async findActiveUsers(): Promise<User[]> {
    return this.find({ where: { is_active: true } });
  }
  
  async findAdmins(): Promise<User[]> {
    return this.find({ where: { role_id: UserRole.ADMIN } });
  }
}