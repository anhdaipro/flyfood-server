import { Injectable, NotFoundException } from '@nestjs/common';
import { Brackets } from 'typeorm';

import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';
import { BatchRepository } from '@database/repositories/batch.reposity';
import { BatchEntity } from '@database/entities/batches.entity';
import { generateUniqueCodeNo } from '@common/utils/func_help';
import { BatchSearchDto } from './dto/filter-search.dto';
import { PaginatedResponse } from '@common/dto';
import { addDateRange } from '@common/utils/query_helper';

@Injectable()
export class BatchService {
  constructor(
    
    private readonly batchRepository: BatchRepository,
  ) {}

  async create(createBatchDto: CreateBatchDto): Promise<BatchEntity> {
    // Kiểm tra mã lô hàng đã tồn tại chưa
    const batch = this.batchRepository.create(createBatchDto);
    const code_no = await generateUniqueCodeNo('P', this.batchRepository);
    batch.code_no = code_no;
    return await this.batchRepository.save(batch);
  }

  async findAll(): Promise<BatchEntity[]> {
    return await this.batchRepository.find({
      relations: ['product', 'productSku'],
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: number): Promise<BatchEntity> {
    const batch = await this.batchRepository.findOne({
      where: { id },
      relations: ['product', 'productSku'],
    });

    if (!batch) {
      throw new NotFoundException(`Lô hàng với ID ${id} không tồn tại`);
    }

    return batch;
  }

  async findByCode(code_no: string): Promise<BatchEntity> {
    const batch = await this.batchRepository.findOne({
      where: { code_no },
      relations: ['product', 'productSku'],
    });

    if (!batch) {
      throw new NotFoundException(`Lô hàng với mã ${code_no} không tồn tại`);
    }

    return batch;
  }

  async update(id: number, updateBatchDto: UpdateBatchDto): Promise<BatchEntity> {
    const batch = await this.findOne(id);
    Object.assign(batch, updateBatchDto);
    return await this.batchRepository.save(batch);
  }

  async remove(id: number): Promise<void> {
    const batch = await this.findOne(id);
    await this.batchRepository.remove(batch);
  }

  async getBatchesByProduct_id(product_id: number): Promise<BatchEntity[]> {
    return await this.batchRepository.find({
      where: { product_id },
      relations: ['product', 'productSku'],
      order: { created_at: 'DESC' },
    });
  }

  async getBatchesBySkuId(skuId: number): Promise<BatchEntity[]> {
    return await this.batchRepository.find({
      where: { product_sku_id: skuId },
      relations: ['product', 'productSku'],
      order: { created_at: 'DESC' },
    });
  }

  async getExpiringBatches(days: number = 30): Promise<BatchEntity[]> {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + days);

    return await this.batchRepository
      .createQueryBuilder('batch')
      .leftJoinAndSelect('batch.product', 'product')
      .leftJoinAndSelect('batch.productSku', 'productSku')
      .where('batch.expiration_date IS NOT NULL')
      .andWhere('batch.expiration_date <= :thresholdDate', { thresholdDate })
      .orderBy('batch.expiration_date', 'ASC')
      .getMany();
  }
   async buildWhereConditions(searchDto: BatchSearchDto) {
    const {received_date_from, received_date_to, manufacture_date_from, manufacture_date_to, search, product_id, product_sku_id, expiration_date_from, expiration_date_to } = searchDto;
    // Build where conditions
    const whereConditions: Record<string, any> = {};
    const queryBuilder = this.batchRepository
      .createQueryBuilder('batch')
      .leftJoinAndSelect('batch.product', 'product')
      .leftJoinAndSelect('batch.productSku', 'product_sku')
    
    addDateRange(queryBuilder, 'batch.received_date', received_date_from, received_date_to);
    addDateRange(queryBuilder, 'batch.manufacture_date', manufacture_date_from, manufacture_date_to);
    addDateRange(queryBuilder, 'batch.expiration_date', expiration_date_from, expiration_date_to);
    // Search condition
    if (search) {
        queryBuilder.andWhere(
            new Brackets(qb => {
                qb.where('batch.code_no ILIKE :search', { search: `%${search}%` })
                .orWhere('product.name ILIKE :search', { search: `%${search}%` })
                .orWhere('product_sku.sku_code ILIKE :search', { search: `%${search}%` });
            })
        );
        
    }
    // Product ID filter
    if (product_id) {
      whereConditions.andWhere('batch.product_id = :product_id',{product_id});
    }

    // Product SKU ID filter
    if (product_sku_id) {
      whereConditions.andWhere('batch.product_sku_id = :product_sku_id', {product_sku_id});
    }

    return queryBuilder;
  }
  async findAllWithPaginationAndSearch(
    searchDto: BatchSearchDto,
  ): Promise<PaginatedResponse<BatchEntity>> {
    const { page, limit } = searchDto;

    const skip = (page - 1) * limit;
    const take = limit;
    const qb = await this.buildWhereConditions(searchDto);
    const [batches,total_record] = await Promise.all([
        qb.clone()
            .skip(skip)
            .take(take)
            .getMany(),
        qb.clone().getCount(),
    ]);
    return {
      list: batches,
      total_record: total_record,
      limit,
    };
  }
}