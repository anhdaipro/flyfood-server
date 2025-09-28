import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersRepository } from '@database/repositories/users.repository';

@Module({
  imports: [],
  providers: [UsersService,UsersRepository],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}