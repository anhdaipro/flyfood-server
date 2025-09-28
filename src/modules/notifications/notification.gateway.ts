import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { UsersRepository } from '@database/repositories/users.repository';

@WebSocketGateway({ cors: { origin: '*' } })
@Injectable()
export class NotificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly connectedUsers = new Map<string, Socket>(); // Map user_id to socket

  constructor(
    readonly jwtService: JwtService,
    readonly usersService: UsersService,
    readonly usersRepository: UsersRepository
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) throw new UnauthorizedException('No token provided');
      const payload = this.jwtService.verify(token);
      const user = await this.usersService.findOneById(payload.sub);
      if (!user) throw new UnauthorizedException('Invalid user');
      
      // Lưu socket với user_id
      this.connectedUsers.set(user.id.toString(), client);
      client.join(`user:${user.id}`); // Join channel riêng
      console.log(`User ${user.id} connected via WebSocket`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    for (const [userId, socket] of this.connectedUsers) {
      if (socket === client) {
        this.connectedUsers.delete(userId);
        console.log(`User ${userId} disconnected`);
        break;
      }
    }
  }

  // Gửi thông báo đến user cụ thể
  sendNotification(userId: number, notification: { id: number; type: string; message: string; created_at: Date }) {
    this.server.to(`user:${userId}`).emit('notification', notification);
  }

  // Gửi thông báo đến tất cả ADMIN
  async sendToAdmins(notification: { id: number; type: string; message: string; created_at: Date }) {
    const admins = await this.usersRepository.findAdmins();
    for (const admin of admins) {
      this.server.to(`user:${admin.id}`).emit('notification', notification);
    }
  }
}