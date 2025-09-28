import { Supplier } from '@database/entities/supplier.entity';
import { TeamTransferEntity } from '@database/entities/team-transfer.entity';
import { TeamEntity } from '@database/entities/team.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class TeamRepository extends Repository<TeamEntity> {
  constructor(readonly dataSource: DataSource) {
    super(TeamEntity, dataSource.createEntityManager());
  }
}