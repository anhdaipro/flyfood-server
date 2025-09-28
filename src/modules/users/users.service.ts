import { Injectable } from '@nestjs/common';
import { User } from '@database/entities/user.entity';
import { UsersRepository } from '@database/repositories/users.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
  ) {}

  findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  findOne(username: string): Promise<User|null> {
    return this.usersRepository.findOneBy({ username });
  }

  async create(user: Partial<User>): Promise<User> {
    const newUser = this.usersRepository.create(user);
    return this.usersRepository.save(newUser);
  }
  async findOneById(id: number): Promise<User|null> {
    return this.usersRepository.findOneBy({ id });
  }
}