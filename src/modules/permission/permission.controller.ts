import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { PermissionService } from "./permission.service";
import { SaveRolePermissionDto, SaveUserPermissionDto } from "./dto/form-permission.dto";
import { Public } from "@common/decorators";
import { SwaggerService } from "src/swagger.service";
import { PermissionScanner } from "./permission.scan";

@ApiTags('Permissions')
@Public()
@Controller('permissions')
export class PermissionController {
  constructor(
    private readonly permissionService: PermissionService,
    private readonly permissionScanner: PermissionScanner
  ) {}

  @Post('role/save')
  @ApiOperation({ summary: 'Thêm/cập nhật action + gán quyền cho role' })
  saveRolePermissions(@Body() dto: SaveRolePermissionDto) {
    return this.permissionService.saveRolePermissions(dto);
  }

  @Post('user/save')
  @ApiOperation({ summary: 'Thêm/cập nhật action + gán quyền cho user' })
  saveUserPermissions(@Body() dto: SaveUserPermissionDto) {
    return this.permissionService.saveUserPermissions(dto);
  }
  @Get('role/:id/actions/grouped')
  @ApiOperation({ summary: 'Lấy danh sách actions đã gán cho role (group theo controller)' })
  getRoleActionsGrouped(@Param('id') roleId: number) {
    return this.permissionService.getRoleActionsGrouped(roleId);
  }

  @Get('user/:id/actions/grouped')
  @ApiOperation({ summary: 'Lấy danh sách actions đã gán cho user (group theo controller)' })
  getUserActionsGrouped(@Param('id') userId: number) {
    return this.permissionService.getUserActionsGrouped(userId);
  }

  @Get('controllers')
  getControllers() {
    return this.permissionScanner.getController();
  }

  // Lấy tất cả actions theo controller
  @Get('actions')
  getActions() {
    return this.permissionScanner.getActions();
  }
  
  @Get('actions/controller/:controllerName')
  getActionsByController(@Param('controllerName') controllerName: string) {
    return this.permissionScanner.getActions(controllerName);
  }
}
