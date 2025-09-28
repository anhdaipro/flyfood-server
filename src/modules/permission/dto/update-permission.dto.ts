// dto/update-permission.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsArray } from 'class-validator';

export class UpdateRolePermissionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  roleId: number;

  @ApiProperty({ example: [1, 2, 3] })
  @IsArray()
  actionIds: number[];
}

export class UpdateUserPermissionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  userId: number;

  @ApiProperty({ example: [1, 2, 3] })
  @IsArray()
  actionIds: number[];
}
