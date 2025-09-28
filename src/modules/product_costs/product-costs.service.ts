// src/product-costs/product-costs.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { ProductCostEntity } from '@database/entities/product_cost.entity';
import { CreateProductCostDto } from './dto/create-product-cost.dto';
import { UpdateProductCostDto } from './dto/update-product-cost.dto';
import { ProductCostResponseDto } from './dto/product-cost-response.dto';
import { PaginatedProductCostResponseDto } from './dto/paginated-product-cost-response.dto';
import { ProductCostRepository } from '@database/repositories/product_cost.reposity';
import * as moment from 'moment';

@Injectable()
export class ProductCostsService {
  constructor(
    private readonly productCostRepository: ProductCostRepository,
  ) {}

  async create(dto: CreateProductCostDto): Promise<ProductCostResponseDto> {
    const productCost = this.productCostRepository.create({
      ...dto,
      calculated_at: moment().format('YYYY-MM-DD HH:mm:ss'),
    });
    const saved = await this.productCostRepository.save(productCost);
    return this.mapToResponseDto(saved);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search: string = '',
  ): Promise<PaginatedProductCostResponseDto> {
    const skip = (page - 1) * limit;
    const [result, total] = await this.productCostRepository.findAndCount({
      skip,
      take: limit,
      order: { created_at: 'DESC' },
    });

    return {
      list: result.map(this.mapToResponseDto),
      total_record: total,
      limit,
    };
  }

  async findOne(id: number): Promise<ProductCostResponseDto> {
    const productCost = await this.productCostRepository.findOne({
      where: { id },
    });
    if (!productCost) throw new NotFoundException(`Chi phí sản phẩm với ID ${id} không tìm thấy`);
    return this.mapToResponseDto(productCost);
  }

  async update(id: number, dto: UpdateProductCostDto): Promise<ProductCostResponseDto> {
    const productCost = await this.productCostRepository.findOne({where: { id }});
    if(!productCost) {
      throw new NotFoundException(`Chi phí sản phẩm với ID ${id} không tìm thấy`);
    }
    Object.assign(productCost, dto);
    await this.productCostRepository.save(productCost);
    return this.mapToResponseDto(productCost);
  }

  async remove(id: number): Promise<void> {
    const result = await this.productCostRepository.delete(id);
    if (result.affected === 0) throw new NotFoundException(`Chi phí sản phẩm với ID ${id} không tìm thấy`);
  }

  private mapToResponseDto(productCost: ProductCostEntity): ProductCostResponseDto {
    return {
      id: productCost.id,
      product_sku_id: productCost.product_sku_id,
      material_cost: productCost.material_cost,
      labor_cost: productCost.labor_cost,
      total_cost: productCost.total_cost,
      calculated_at: productCost.calculated_at,
      created_at: productCost.created_at,
      updated_at: productCost.updated_at,
    };
  }
}