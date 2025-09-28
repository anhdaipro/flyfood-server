import { Controller, Get, Post, Patch, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { CreateProductSkuRecipeDto } from './dto/create-product-sku-recipe.dto';
import { UpdateProductSkuRecipeDto } from './dto/update-product-sku-recipe.dto';
import { QueryProductSkuRecipeDto } from './dto/query-product-sku-recipe.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ProductSkuRecipesService } from './product_sku_recipe.service';
import { ProductSkuRecipeEntity } from '@database/entities/product_sku_recipes.entity';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { ProductSkuRecipeResponseDto } from './response/product-sku-recipe-response.dto';

@ApiTags('Quản lí công thức món ăn')
@ApiBearerAuth()
@Controller('product-sku-recipes')
export class ProductSkuRecipesController {
  constructor(private readonly service: ProductSkuRecipesService) {}

  @Post()
  @ApiSwaggerGenerate('Tạo công thức SKU', 'Tạo công thức SKU mới', ProductSkuRecipeEntity)
  create(@Body() dto: CreateProductSkuRecipeDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @ApiSwaggerGenerate('Cập nhật công thức SKU', 'Cập nhật thông tin công thức SKU theo ID', ProductSkuRecipeEntity)
  update(@Param('id') id: string, @Body() dto: UpdateProductSkuRecipeDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate('Xóa công thức SKU', 'Xóa công thức SKU theo ID')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Get(':id')
  @ApiSwaggerGenerate('Lấy chi tiết công thức SKU', 'Lấy công thức SKU theo ID', ProductSkuRecipeEntity)
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get()
  @ApiSwaggerGenerate('Danh sách công thức SKU', 'Danh sách công thức SKU với phân trang và search', ProductSkuRecipeResponseDto)
  findAll(@Query() query: QueryProductSkuRecipeDto) {
    return this.service.findAll(query);
  }
}
