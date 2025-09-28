import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductSkuRecipeEntity } from '@database/entities/product_sku_recipes.entity';

import { ProductSkuRecipeRepository } from '@database/repositories/product_sku_recipe.reposity';
import { ProductSkuRepository } from '@database/repositories/product_sku.reposity';
import { UnitRepository } from '@database/repositories/unit.reposity';
import { CreateProductSkuRecipeDto } from './dto/create-product-sku-recipe.dto';
import { UpdateProductSkuRecipeDto } from './dto/update-product-sku-recipe.dto';
import { QueryProductSkuRecipeDto } from './dto/query-product-sku-recipe.dto';

@Injectable()
export class ProductSkuRecipesService {
  constructor(
    private readonly repo: ProductSkuRecipeRepository,
    private readonly unitRepo: UnitRepository,
    private readonly productSkuRepo: ProductSkuRepository,
  ) {}

  async create(dto: CreateProductSkuRecipeDto): Promise<ProductSkuRecipeEntity> {
    // 1. Check unit tồn tại
    const unit = await this.unitRepo.findOneBy({ id: dto.unit_id });
    if (!unit) throw new BadRequestException(`Unit with id ${dto.unit_id} does not exist`);

    //2. Check product_sku_id hoặc ingredient_sku_id nếu cần
    const productSku = await this.productSkuRepo.findOneBy({ id: dto.product_sku_id });
    if (!productSku) throw new BadRequestException(`Product SKU with id ${dto.product_sku_id} does not exist`);

    // const ingredientSku = await this.ingredientSkuRepo.findOneBy({ id: dto.ingredient_sku_id });
    // if (!ingredientSku) throw new BadRequestException(`Ingredient SKU with id ${dto.ingredient_sku_id} does not exist`);
    const entity = this.repo.create(dto);
    await this.repo.save(entity);
    return entity
  }

  async update(id: string, dto: UpdateProductSkuRecipeDto): Promise<ProductSkuRecipeEntity> {
    const productSkuRecipe = await this.repo.findOneBy({ id });
    if (!productSkuRecipe) throw new BadRequestException(`Product SKU Recipe with id ${id} does not exist`);
    const unit = await this.unitRepo.findOneBy({ id: dto.unit_id });
    if (!unit) throw new BadRequestException(`Unit with id ${dto.unit_id} does not exist`);
    Object.assign(productSkuRecipe, dto);
    await this.repo.save(productSkuRecipe);
    return productSkuRecipe;
  }

  async remove(id: string): Promise<void> {
    await this.repo.delete(id);
  }

  findOne(id: string): Promise<ProductSkuRecipeEntity | null> {
    return this.repo.findOneBy({ id });
  }

  async findAll(query: QueryProductSkuRecipeDto) {
    const { page = 1, limit = 10, search } = query;
    const qb = this.repo.createQueryBuilder('recipe');

    if (search) {
      qb.where(
        'recipe.ingredient_id::text LIKE :search OR recipe.product_sku_id::text LIKE :search',
        { search: `%${search}%` },
      );
    }

    qb.skip((page - 1) * limit).take(limit);

    const [data, total_record] = await qb.getManyAndCount();

    return { data, total_record, page, limit };
  }
}
