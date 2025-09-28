import { Supplier } from '@database/entities/supplier.entity';
import { TeamTransferEntity } from '@database/entities/team-transfer.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class TeamTransferRepository extends Repository<TeamTransferEntity> {
  constructor(readonly dataSource: DataSource) {
    super(TeamTransferEntity, dataSource.createEntityManager());
  }
}