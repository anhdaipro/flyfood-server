// src/product-costs/product-costs.controller.ts
import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { ProductCostsService } from './product-costs.service';
import { CreateProductCostDto } from './dto/create-product-cost.dto';
import { UpdateProductCostDto } from './dto/update-product-cost.dto';
import { ProductCostResponseDto } from './dto/product-cost-response.dto';
import { PaginatedProductCostResponseDto } from './dto/paginated-product-cost-response.dto';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';


@Controller('product-costs')
export class ProductCostsController {
  constructor(private readonly productCostsService: ProductCostsService) {}

  @Post()
  @ApiSwaggerGenerate(
    'Tạo chi phí sản phẩm',
    'Tạo mới một bản ghi chi phí sản phẩm.',
    ProductCostResponseDto,
  )
  create(@Body() dto: CreateProductCostDto): Promise<ProductCostResponseDto> {
    return this.productCostsService.create(dto);
  }

  @Get()
  @ApiSwaggerGenerate(
    'Lấy danh sách chi phí sản phẩm',
    'Lấy danh sách chi phí sản phẩm với phân trang và tìm kiếm.',
    PaginatedProductCostResponseDto,
  )
  findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search: string = '',
  ): Promise<PaginatedProductCostResponseDto> {
    return this.productCostsService.findAll(+page, +limit, search);
  }

  @Get(':id')
  @ApiSwaggerGenerate(
    'Lấy chi tiết chi phí sản phẩm',
    'Lấy thông tin chi phí sản phẩm theo ID.',
    ProductCostResponseDto,
  )
  findOne(@Param('id') id: string): Promise<ProductCostResponseDto> {
    return this.productCostsService.findOne(+id);
  }

  @Patch(':id')
  @ApiSwaggerGenerate(
    'Cập nhật chi phí sản phẩm',
    'Cập nhật thông tin chi phí sản phẩm theo ID.',
    ProductCostResponseDto,
  )
  update(@Param('id') id: string, @Body() dto: UpdateProductCostDto): Promise<ProductCostResponseDto> {
    return this.productCostsService.update(+id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate(
    'Xóa chi phí sản phẩm',
    'Xóa chi phí sản phẩm theo ID.',
  )
  remove(@Param('id') id: string): Promise<void> {
    return this.productCostsService.remove(+id);
  }
}