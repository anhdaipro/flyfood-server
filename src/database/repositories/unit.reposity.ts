import { Injectable } from '@nestjs/common';
import { DataSource, In, Repository } from 'typeorm';
import { UnitEntity } from '@database/entities/unit.entity';

@Injectable()
export class UnitRepository extends Repository<UnitEntity> {
  constructor(readonly dataSource: DataSource) {
    super(UnitEntity, dataSource.createEntityManager());
  }

  async getUnitBase(aId: number[]): Promise<UnitEntity[]> {
    return await this.find({
      where: {
        id: In(aId),
      },
    });
  }
}