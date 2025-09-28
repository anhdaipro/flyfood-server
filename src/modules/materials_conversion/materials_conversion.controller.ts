import { Controller, Get, Post, Patch, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { MaterialsConversionService } from './materials_conversion.service';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { MaterialsConversionEntity } from '@database/entities/materials_conversion.entity';
import { CreateMaterialsConversionDto } from './dto/create-materials-conversion.dto';
import { UpdateMaterialsConversionDto } from './dto/update-materials-conversion.dto';
import { QueryMaterialsConversionDto } from './dto/query-materials-conversion.dto';
import { MaterialsConversionResponseDto } from './response/materials-conversion-response.dto';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';

@ApiTags('quản lí vật tư quy đổi')
@ApiBearerAuth()
@Controller('materials-conversion')
export class MaterialsConversionController {
  constructor(private readonly service: MaterialsConversionService) {}

  @Post()
  @ApiSwaggerGenerate('Tạo chuyển đổi vật liệu', 'Tạo bản ghi chuyển đổi mới', MaterialsConversionEntity)
  create(@Body() dto: CreateMaterialsConversionDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @ApiSwaggerGenerate('Cập nhật chuyển đổi vật liệu', 'Cập nhật bản ghi chuyển đổi theo ID', MaterialsConversionEntity)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMaterialsConversionDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate('Xóa chuyển đổi vật liệu', 'Xóa bản ghi chuyển đổi theo ID')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  @Get(':id')
  @ApiSwaggerGenerate('Lấy chi tiết chuyển đổi vật liệu', 'Lấy bản ghi chuyển đổi theo ID', MaterialsConversionEntity)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Get()
  @ApiSwaggerGenerate(
    'Danh sách chuyển đổi vật liệu',
    'Lấy toàn bộ bản ghi chuyển đổi với phân trang và tìm kiếm',
    MaterialsConversionResponseDto,
  )
  findAll(@Query() query: QueryMaterialsConversionDto) {
    return this.service.findAll(query);
  }
}
