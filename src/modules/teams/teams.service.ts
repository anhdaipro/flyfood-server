import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamEntity } from '@database/entities/team.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { TeamRepository } from '@database/repositories/team.reposity';
import { DepartmentRepository } from '@database/repositories/department.reposity';

@Injectable()
export class TeamsService {
  constructor(
    private readonly teamRepo: TeamRepository,
    private readonly departmentRepo: DepartmentRepository
  ) {}

  async create(dto: CreateTeamDto): Promise<TeamEntity> {
    const department = await this.departmentRepo.findOne({ where: { id: dto.department_id } });
    if (!department) throw new NotFoundException('Department not found');
    const team = this.teamRepo.create(dto);
    return this.teamRepo.save(team);
  }

  async findAll(): Promise<TeamEntity[]> {
    return this.teamRepo.find();
  }

  async findOne(id: number): Promise<TeamEntity> {
    const team = await this.teamRepo.findOne({ where: { id } });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  async remove(id: number): Promise<void> {
    const result = await this.teamRepo.delete(id);
    if (result.affected === 0) throw new NotFoundException('Team not found');
  }
}
