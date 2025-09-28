import { ExternalProductMappingRepository } from "@database/repositories/external_product_mapping.reposity";

import { CreateExternalProductMappingDto } from './dto/create-external-product-mapping.dto';
import { UpdateExternalProductMappingDto } from './dto/update-external-product-mapping.dto';
import { QueryExternalProductMappingDto } from './dto/query-external-product-mapping.dto';
export class ExternalProductMappingService {
    constructor(
        private readonly externalProductMappingsRepository: ExternalProductMappingRepository,
      ) {}
    async create(dto: CreateExternalProductMappingDto) {
    const entity = this.externalProductMappingsRepository.create(dto);
    return this.externalProductMappingsRepository.save(entity);
  }

  async findAll(query: QueryExternalProductMappingDto) {
    const { page = 1, limit = 10, search } = query;
    const qb = this.externalProductMappingsRepository.createQueryBuilder('mapping')
      .leftJoinAndSelect('mapping.product', 'product')
      .leftJoinAndSelect('mapping.sku', 'sku')
      .take(limit)
      .skip((page - 1) * limit);

    if (search) {
      qb.andWhere('mapping.external_name ILIKE :search OR mapping.external_product_id ILIKE :search', { search: `%${search}%` });
    }

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: number) {
    return this.externalProductMappingsRepository.findOne({ where: { id }, relations: ['product', 'sku'] });
  }

  async update(id: number, dto: UpdateExternalProductMappingDto) {
    await this.externalProductMappingsRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.externalProductMappingsRepository.delete(id);
  }
}