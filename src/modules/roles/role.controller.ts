import { Controller, Get, Post, Body, Param, Put, Delete, ParseIntPipe } from '@nestjs/common';
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RoleEntity } from '@database/entities/role.entity';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ActionName } from '@common/decorators';


@ApiTags('Quản lí role')
@ApiBearerAuth()
@Controller('roles')
export class RoleController {
    constructor(private readonly roleService: RoleService) {}

    @Post('create')
    @ActionName('create', 'Tạo mới')
    @ApiSwaggerGenerate('Create Role', 'Tạo vai trò mới', RoleEntity)
    create(@Body() dto: CreateRoleDto) {
        return this.roleService.create(dto);
    }

    @Get()
    @ActionName('getall', 'Xem danh sách')
    @ApiSwaggerGenerate('Get All Roles', 'Lấy danh sách tất cả vai trò', RoleEntity, true)
    findAll() {
        return this.roleService.findAll();
    }

    @Post(':id/update')
    @ActionName('update', 'Cập nhật')
    @ApiSwaggerGenerate('Update Role', 'Cập nhật thông tin vai trò', RoleEntity)
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto) {
        return this.roleService.update(id, dto);
    }

    @Post(':id/delete')
    @ActionName('delete', 'Xóa')
    @ApiSwaggerGenerate('Delete Role', 'Xóa vai trò theo id', RoleEntity)
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.roleService.remove(id);
    }
}
