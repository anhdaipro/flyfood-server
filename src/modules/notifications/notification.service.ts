import { Injectable } from '@nestjs/common';
import { Notification } from '@database/entities/notification.entity';
import { UsersService } from '@modules/users/users.service';
import { MailerService } from '@nestjs-modules/mailer';
import { NotificationGateway } from './notification.gateway';
import { UsersRepository } from '@database/repositories/users.repository';
import { NotificationRepository } from '@database/repositories/notification.reposity';

@Injectable()
export class NotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly usersService: UsersService,
    private readonly mailerService: MailerService,
    private readonly notificationGateway: NotificationGateway,
    private readonly usersRepository: UsersRepository,
  ) {}

  async create(userId: number, type: string, message: string): Promise<Notification> {
    const user = await this.usersService.findOneById(userId);
    const notification = this.notificationRepository.create({ user: { id: userId }, type, message });
    await this.notificationRepository.save(notification);

    // Gửi email nếu user có email
    if (user && user.email != "") {
      await this.mailerService.sendMail({
        to: user.email,
        subject: `Flyfood Notification: ${type}`,
        template: './notification',
        context: { message, type },
      });
    }

    return notification;
  }

  async findByUser(userId: number): Promise<Notification[]> {
    return this.notificationRepository.find({ where: { user: { id: userId } }, order: { created_at: 'DESC' } });
  }

  async markAsRead(id: number): Promise<Notification | null> {
    const notification = await this.notificationRepository.findOneBy({ id });
    if (notification) {
      notification.status = 'read';
      return this.notificationRepository.save(notification);
    }
    return null;
  }
  async createForAdmins(type: string, message: string): Promise<void> {
    const admins = await this.usersRepository.findAdmins();
    for (const admin of admins) {
      const notification = this.notificationRepository.create({ user: { id: admin.id }, type, message });
      const saved = await this.notificationRepository.save(notification);
      this.notificationGateway.sendNotification(admin.id, {
        id: saved.id,
        type: saved.type,
        message: saved.message,
        created_at: saved.created_at,
      });
      if (admin.email) {
        await this.mailerService.sendMail({
          to: admin.email,
          subject: `Flyfood Notification: ${type}`,
          template: './notification',
          context: { message, type },
        });
      }
    }
  }
}