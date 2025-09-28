import { ProductSkuRecipeEntity } from '@database/entities/product_sku_recipes.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, In, Repository } from 'typeorm';

@Injectable()
export class ProductSkuRecipeRepository extends Repository<ProductSkuRecipeEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ProductSkuRecipeEntity, dataSource.createEntityManager());
  }
  
  async getRecipesByProductSkuIds(aSkuId: number[]): Promise<ProductSkuRecipeEntity[]> {
      return await this.find({
        where: {
          product_sku_id: In(aSkuId)
        }
      })
    }
}