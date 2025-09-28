import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { BranchEntity } from '@database/entities/branch.entity';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { BrandEntity } from '@database/entities/brands.entity';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { BrandsService } from './brand.service';

@ApiTags('Quản lí thương hiệu')
@ApiBearerAuth()
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Post()
  @ApiSwaggerGenerate('Tạo thương hiệu', 'Tạo thương hiệu mới', BrandEntity)
  create(@Body() dto: CreateBrandDto) {
    return this.brandsService.create(dto);
  }

  @Get()
  @ApiSwaggerGenerate('Danh sách thương hiệu', 'Lấy toàn bộ thương hiệu', BrandEntity, true)
  findAll() {
    return this.brandsService.findAll();
  }

  @Get(':id')
  @ApiSwaggerGenerate('Lấy thương hiệu', 'Lấy chi tiết thương hiệu theo ID', BrandEntity)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.brandsService.findOne(id);
  }

  @Patch(':id')
  @ApiSwaggerGenerate('Cập nhật thương hiệu', 'Cập nhật thông tin thương hiệu theo ID', BrandEntity)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBrandDto) {
    return this.brandsService.update(id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate('Xóa thương hiệu', 'Xóa thương hiệu theo ID')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.brandsService.remove(id);
  }
}
