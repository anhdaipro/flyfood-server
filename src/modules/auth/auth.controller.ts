import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiResponse,ApiBody,ApiOperation } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { UserResponse } from './reposonse/user_login.response';
import { Public } from '@common/decorators';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';


@Controller('auth')
export class AuthController {
  constructor(readonly authService: AuthService) {}
  
  @Public()
  @ApiSwaggerGenerate('Đăng nhập', 'API đăng nhập hệ thống', UserResponse)
  @Post('login')
  async login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }
}