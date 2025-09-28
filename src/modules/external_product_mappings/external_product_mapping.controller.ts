import { Controller, Get, Post, Body, Param, Delete, Put, Query, ParseIntPipe } from '@nestjs/common';
import { ExternalProductMappingService } from './external_product_mapping.service';
import { CreateExternalProductMappingDto } from './dto/create-external-product-mapping.dto';
import { UpdateExternalProductMappingDto } from './dto/update-external-product-mapping.dto';
import { QueryExternalProductMappingDto } from './dto/query-external-product-mapping.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('External Product Mappings')
@ApiBearerAuth()
@Controller('external-product-mappings')
export class ExternalProductMappingController {
  constructor(private readonly service: ExternalProductMappingService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo mapping sản phẩm bên ngoài' })
  create(@Body() dto: CreateExternalProductMappingDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách mapping với search và phân trang' })
  findAll(@Query() query: QueryExternalProductMappingDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy thông tin mapping theo ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Cập nhật mapping sản phẩm' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateExternalProductMappingDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mapping sản phẩm' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
