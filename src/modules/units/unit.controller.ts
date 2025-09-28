import { Controller, Get, Post, Body, Query, Param, Put, Delete } from '@nestjs/common';
import { UnitService } from './unit.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { QueryUnitDto } from './dto/query-unit.dto';
import { UnitEntity } from '@database/entities/unit.entity';
import { UnitResponseDto } from './response/unit-response.dto';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth()
@ApiTags('Quản li đơn vị tính')
@Controller('units')
export class UnitController {
  constructor(private readonly service: UnitService) {}

  @Get()
  @ApiSwaggerGenerate('Danh sách đơn vị tính', 'Phân trang & tìm kiếm', UnitResponseDto)
  async findAll(@Query() query: QueryUnitDto) {
    return await this.service.findAll(query);
  }

  @Post()
  @ApiSwaggerGenerate('Tạo đơn vị tính', 'Thêm đơn vị tính mới', UnitEntity)
  async create(@Body() dto: CreateUnitDto) {
    return await this.service.create(dto);
  }

  @Put(':id')
  @ApiSwaggerGenerate('Cập nhật đơn vị tính', 'Sửa thông tin đơn vị tính', UnitEntity)
  async update(@Param('id') id: number, @Body() dto: UpdateUnitDto) {
    return await this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate('Xóa đơn vị tính', 'Xóa theo ID', UnitEntity)
  async remove(@Param('id') id: number) {
    return await this.service.remove(id);
  }
}
