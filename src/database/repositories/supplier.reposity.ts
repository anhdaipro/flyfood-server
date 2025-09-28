import { Supplier } from '@database/entities/supplier.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class SupplierRepository extends Repository<Supplier> {
  constructor(readonly dataSource: DataSource) {
    super(Supplier, dataSource.createEntityManager());
  }

  
}