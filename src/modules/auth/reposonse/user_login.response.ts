import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';

export class UserResponse {
  @ApiProperty({ 
    description: 'ID của user',
    example: 1 
  })
  id: number;

  @ApiProperty({ 
    description: 'Tên đăng nhập',
    example: 'employee001' 
  })
  username: string;

  @ApiProperty({ 
    description: 'Vai trò hệ thống (1: Employee, 2: Manager, 3: Admin)',
    example: 1,
    enum: [1, 2, 3] 
  })
  role: number;

  @ApiProperty({ 
    description: 'Access token cho authentication',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' 
  })
  access_token: string;

  @ApiProperty({ 
    description: 'Refresh token để làm mới access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' 
  })
  refresh_token: string;

  @ApiProperty({ 
    description: 'Thời gian hết hạn của access token (giây)',
    example: 3600 
  })
  expires_in: number;

  @ApiProperty({ 
    description: 'Tên hiển thị của user',
    example: 'Nguyễn Văn A' 
  })
  name: string;

  @ApiPropertyOptional({ 
    description: 'Email của user',
    example: 'employee@example.com',
    required: false 
  })
  email?: string;

  @Exclude()
  password: string;

  @Exclude()
  hash_password: string;
}