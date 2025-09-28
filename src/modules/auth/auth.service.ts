import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '@modules/users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { User } from '@database/entities/user.entity';
import { EmployeeRepository } from '@database/repositories/employee.reposity';
import { UserRole } from '@common/constant';
import { RedisClientService } from 'src/redis-client/redis-client.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly employeesRepository: EmployeeRepository,
    private readonly redisClientService: RedisClientService
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    if (user && await bcrypt.compare(password, user.hash_password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async generateTokens(user: User) {
    const payload = { 
      user_id: user.id, 
      username: user.username, 
      role_id: user.role_id,
      company_id: user.company_id
    };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '8h' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '100d' });
    await this.redisClientService.set(
      `ACCESS_TOKEN:${accessToken}`, // key có thể thêm prefix
      JSON.stringify(payload),  // value là payload string
      8 * 60 * 60
    );
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }
  async login(loginDto: LoginDto) {
    const user = await this.usersService.findOne(loginDto.username);
    console.log(loginDto.password)
    if (!user || !await bcrypt.compare(loginDto.password, user.hash_password)) {
      throw new UnauthorizedException('Username hoặc mật khẩu không đúng');
    }

    if (!user.is_active) {
      throw new UnauthorizedException('Tài khoản đã bị khóa');
    }
    console.log(user)
    let profile;
    if(user.role_id == UserRole.STAFF) {
        profile = await this.employeesRepository.findOneBy({user_id:user.id})
    }
    const { password, hash_password, ...result } = user;
    const tokens = await this.generateTokens(user);

    return {
      user: result,
      profile: profile,
      ...tokens,
    };
  }

}