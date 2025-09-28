import { DeliveryEntity } from '@database/entities/delivery.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class DeliveryRepository extends Repository<DeliveryEntity> {
  constructor(readonly dataSource: DataSource) {
    super(DeliveryEntity, dataSource.createEntityManager());
  }

}