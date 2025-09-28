import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { MaterialsConversionEntity } from '@database/entities/materials_conversion.entity';

@Injectable()
export class MaterialsConversionRepository extends Repository<MaterialsConversionEntity> {
  constructor(readonly dataSource: DataSource) {
    super(MaterialsConversionEntity, dataSource.createEntityManager());
  }
  
  async getConvertUnit(product_id:number, from_unit_id: number, to_unit_id: number): Promise<MaterialsConversionEntity| null> {
    return await this.findOneBy({
        product_id,
        from_unit_id,
        to_unit_id,
        
    });
  }
}