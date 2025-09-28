import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { TeamEntity } from '@database/entities/team.entity';
import { ApiTags } from '@nestjs/swagger';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';


@ApiTags('Teams')
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  @ApiSwaggerGenerate('Tạo team', 'API tạo team mới', TeamEntity)
  create(@Body() dto: CreateTeamDto): Promise<TeamEntity> {
    return this.teamsService.create(dto);
  }

  @Get()
  @ApiSwaggerGenerate('Danh sách team', 'API lấy toàn bộ team', TeamEntity, true)
  findAll(): Promise<TeamEntity[]> {
    return this.teamsService.findAll();
  }

  @Get(':id')
  @ApiSwaggerGenerate('Chi tiết team', 'API lấy chi tiết team theo ID', TeamEntity)
  findOne(@Param('id') id: number): Promise<TeamEntity> {
    return this.teamsService.findOne(+id);
  }

  @Delete(':id')
  @ApiSwaggerGenerate('Xoá team', 'API xoá team theo ID')
  remove(@Param('id') id: number): Promise<void> {
    return this.teamsService.remove(+id);
  }
}
