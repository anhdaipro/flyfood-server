import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber } from 'class-validator';

export class CreateProductSkuRecipeDto {
  @ApiProperty({ description: 'ID SKU sản phẩm' })
  @IsInt()
  product_sku_id: number;

  @ApiProperty({ description: 'ID SKU nguyên liệu' })
  @IsInt()
  ingredient_sku_id: number;

  @ApiProperty({ description: 'ID nguyên liệu' })
  @IsInt()
  ingredient_id: number;

  @ApiProperty({ description: 'Số lượng' })
  @IsNumber()
  quantity: number;

  @ApiProperty({ description: 'ID đơn vị tính' })
  @IsInt()
  unit_id: number;
}
