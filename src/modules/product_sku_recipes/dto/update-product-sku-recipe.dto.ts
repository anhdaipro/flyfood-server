import { PartialType } from '@nestjs/swagger';
import { CreateProductSkuRecipeDto } from './create-product-sku-recipe.dto';

export class UpdateProductSkuRecipeDto extends PartialType(CreateProductSkuRecipeDto) {}
