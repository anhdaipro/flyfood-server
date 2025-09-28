import { AttributeOptionEntity } from '@database/entities/attribute_option.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class AttributeOptionRepository extends Repository<AttributeOptionEntity> {
  constructor(readonly dataSource: DataSource) {
    super(AttributeOptionEntity, dataSource.createEntityManager());
  }
  async countRecordByArrAttributeId(aAttributeId: number[]) {
    if(aAttributeId.length === 0) return [];
    return await this.createQueryBuilder('ao')
    .select('ao.attribute_id', 'attribute_id')
    .addSelect('COUNT(*)', 'count')
    .where('ao.attribute_id IN (:...ids)', { ids: aAttributeId })
    .groupBy('ao.attribute_id')
    .getRawMany();
  }

}