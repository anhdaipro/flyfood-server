import { ApiProperty } from '@nestjs/swagger';
import { ProductSkuRecipeEntity } from '@database/entities/product_sku_recipes.entity';

export class ProductSkuRecipeResponseDto {
  @ApiProperty()
  data: ProductSkuRecipeEntity[];

  @ApiProperty()
  total_record: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;
}
