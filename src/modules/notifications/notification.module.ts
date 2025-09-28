import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationRepository } from '@database/repositories/notification.reposity';
import { UsersModule } from '@modules/users/users.module';
import { NotificationGateway } from './notification.gateway';

@Module({
  imports: [UsersModule],
  providers: [NotificationService, NotificationRepository, NotificationGateway],
  controllers: [],
  exports: [NotificationService, NotificationRepository],
})
export class NotificationModule {}