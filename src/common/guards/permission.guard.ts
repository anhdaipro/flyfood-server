import { TokenData } from '@common/interfaces/auth.interfare';
import { ActionEntity } from '@database/entities/action.entity';
import { RolePermissionEntity } from '@database/entities/role_permissions.entity';
import { UserPermissionEntity } from '@database/entities/user_permissions.entity';
import { ActionRepository } from '@database/repositories/action.reposity';
import { RolePermissionRepository } from '@database/repositories/role_permission.reposity';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Lấy metadata từ decorator @ActionName
    const actionMeta = this.reflector.get<{ code: string; description?: string }>(
      'action',
      context.getHandler(),
    );
    if (!actionMeta) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user; // đã được JwtAuthGuard gắn vào

    if (!user) {
      throw new ForbiddenException('User không có role');
    }
    const controllerClass = context.getClass();
    const controllerName = controllerClass.name;
    const hasPermission = await this.checkPermission(user, controllerName, actionMeta.code);

    if (!hasPermission) {
      throw new ForbiddenException(
        `Bạn không có quyền truy cập action ${actionMeta.code}`,
      );
    }

    return true;
  }

    private async checkPermission(user: any, controller: string, actionCode: string): Promise<boolean> {
        const {role_id, user_id} = user as TokenData
        const rolePermissionRepo = this.dataSource.getRepository(RolePermissionEntity);
        const userPermissionRepo = this.dataSource.getRepository(UserPermissionEntity);
        const actionRepo = this.dataSource.getRepository(ActionEntity);
        const mAction = await actionRepo.findOne({
            where: {
                controller: controller,
                action: actionCode
            }
        })
        if(!mAction) {
            return true
        }
        const [rolePermission, userPermission] = await Promise.all([
            rolePermissionRepo.findOne({
            where: {
                role_id: role_id,
                action_id: mAction.id
            }
            }),
            userPermissionRepo.findOne({
            where: {
                user_id: user_id,
                action_id: mAction.id
            }
            })
        ])
        if(!rolePermission  && !userPermission) {
            return false
        }
        return true
    }
}
