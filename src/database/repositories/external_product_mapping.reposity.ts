import { ExternalProductMappingEntity } from '@database/entities/external_product_mappings.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, In, Repository } from 'typeorm';

@Injectable()
export class ExternalProductMappingRepository extends Repository<ExternalProductMappingEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ExternalProductMappingEntity, dataSource.createEntityManager());
  }

  async findByExternalId(external_product_id: string, source: string){
    return await this.findOneBy({external_product_id, source})
  }
  async findArrIdSkuInternal(aSkuExternalId: string[], source: string): Promise<{external_product_id: string; product_sku_id: number, product_id: number}[]> {
    return await this.find({
    where: {
      external_product_id: In(aSkuExternalId), // assuming cột lưu SKU ngoài là external_id
      source: source,
    },
    select: ['external_product_id','product_sku_id', 'product_id'], // chỉ lấy id nội bộ nếu muốn
  });
  }
}