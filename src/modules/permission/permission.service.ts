import { ActionEntity } from "@database/entities/action.entity";
import { ActionInputDto, SaveRolePermissionDto, SaveUserPermissionDto } from "./dto/form-permission.dto";
import { ActionResponseDto } from "./dto/action-response.dto";
import { Injectable } from "@nestjs/common";
import { ActionRepository } from "@database/repositories/action.reposity";
import { UserPermissionRepository } from "@database/repositories/user_permission.reposity";
import { RolePermissionRepository } from "@database/repositories/role_permission.reposity";
import { In, Not } from "typeorm";

// permission.service.ts
@Injectable()
export class PermissionService {
  constructor(
    private rolePermissionRepo: RolePermissionRepository,
    private userPermissionRepo: UserPermissionRepository,
    private actionRepo: ActionRepository,
  ) {}

  private async upsertActions(actions: ActionInputDto[]): Promise<ActionEntity[]> {
    const ids = actions.map(a => a.id);
    await this.actionRepo.delete({ id: Not(In(ids)) });
    const result: ActionEntity[] = [];
    const aActionCreate: ActionEntity[] = [];
    for (const a of actions) {
      if (a.id) {
        await this.actionRepo.update(a.id, a);
        const updated = await this.actionRepo.findOneBy({ id: a.id });
        if (updated) result.push(updated);
      } else {
        // insert mới
        const actionCreate = this.actionRepo.create(a);
        aActionCreate.push(actionCreate);
      }
    }
    const inserted = await this.actionRepo.save(aActionCreate);
    result.push(...inserted);
    return result;
  }

  async saveRolePermissions(dto: SaveRolePermissionDto) {
    const actions = await this.upsertActions(dto.actions);
    // xoá quyền cũ
    await this.rolePermissionRepo.delete({ role_id: dto.roleId });

    // gắn lại quyền mới
    const records = actions.map(a => ({
      role_id: dto.roleId,
      action_id: a.id,
    }));
    return this.rolePermissionRepo.save(records);
  }

  async saveUserPermissions(dto: SaveUserPermissionDto) {
    const actions = await this.upsertActions(dto.actions);

    await this.userPermissionRepo.delete({ user_id: dto.userId });

    const records = actions.map(a => ({
      user_id: dto.userId,
      action_id: a.id,
    }));
    return this.userPermissionRepo.save(records);
  }
   // helper: lấy actions grouped theo controller kèm assigned flag
  async getRoleActionsGrouped(roleId: number) {
    const actions = await this.actionRepo.find();
    const rolePermissions = await this.rolePermissionRepo.find({ where: { role_id: roleId } });
    const assignedIds = new Set(rolePermissions.map(rp => rp.action_id));

    const grouped: Record<string, any[]> = {};
    for (const a of actions) {
      if (!grouped[a.controller]) grouped[a.controller] = [];
      grouped[a.controller].push({
        id: a.id,
        action: a.action,
        method: a.method,
        path: a.path,
        summary: a.summary,
        assigned: assignedIds.has(a.id),
      });
    }

    return Object.entries(grouped).map(([controller, acts]) => ({
      controller,
      actions: acts,
    }));
  }

  async getUserActionsGrouped(userId: number) {
    const actions = await this.actionRepo.find();
    const userPermissions = await this.userPermissionRepo.find({ where: { user_id: userId } });
    const assignedIds = userPermissions.map(up => up.action_id);

    const grouped: Record<string, any[]> = {};
    for (const a of actions) {
      if (!grouped[a.controller]) grouped[a.controller] = [];
      grouped[a.controller].push({
        id: a.id,
        action: a.action,
        method: a.method,
        path: a.path,
        summary: a.summary,
        assigned: assignedIds.includes(a.id),
      });
    }

    return Object.entries(grouped).map(([controller, acts]) => ({
      controller,
      actions: acts,
    }));
  }
}
