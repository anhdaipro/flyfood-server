import {CompanyEntity } from '@database/entities/company.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class CompanyRepository extends Repository<CompanyEntity> {
  constructor(readonly dataSource: DataSource) {
    super(CompanyEntity, dataSource.createEntityManager());
  }

}