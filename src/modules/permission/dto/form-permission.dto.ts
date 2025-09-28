import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsArray, ValidateNested, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class ActionInputDto {
  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  id?: number;

  @ApiProperty({ example: 'UserController' })
  @IsString()
  controller: string;

  @ApiProperty({ example: 'getUsers' })
  @IsString()
  action: string;

  @ApiProperty({ example: 'GET' })
  @IsString()
  method: string;

  @ApiProperty({ example: '/users' })
  @IsString()
  path: string;

  @ApiProperty({ example: 'Lấy danh sách user', required: false })
  @IsOptional()
  summary?: string;
}

export class SaveRolePermissionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  roleId: number;

  @ApiProperty({ type: [ActionInputDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActionInputDto)
  actions: ActionInputDto[];
}

export class SaveUserPermissionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  userId: number;

  @ApiProperty({ type: [ActionInputDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActionInputDto)
  actions: ActionInputDto[];
}