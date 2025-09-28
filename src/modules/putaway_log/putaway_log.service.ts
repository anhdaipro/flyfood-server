import { Injectable } from '@nestjs/common';
import { DataSource, Repository, Like } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { PutawayLogEntity } from '@database/entities/putaway_log.entity';

import { PutawayLogRepository } from '@database/repositories/putaway_log.reposity';
import { CreatePutawayDto } from './dto/create-putaway.dto';
import { UpdatePutawayDto } from './dto/update-putaway.dto';
import { QueryPutawayDto } from './dto/query-putaway.dto';

@Injectable()
export class PutawayService {
  constructor(
    private readonly putawayRepo: PutawayLogRepository,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreatePutawayDto): Promise<PutawayLogEntity> {
    const item = this.putawayRepo.create(dto);
    return this.putawayRepo.save(item);
  }

  async update(id: number, dto: UpdatePutawayDto): Promise<PutawayLogEntity | null> {
    await this.putawayRepo.update(id, dto);
    return this.putawayRepo.findOneBy({ id });
  }

  async delete(id: number): Promise<void> {
    await this.putawayRepo.delete(id);
  }

  async findOne(id: number): Promise<PutawayLogEntity | null> {
    return this.putawayRepo.findOneBy({ id });
  }

  async findAll(query: QueryPutawayDto) {
    const { page = 1, limit = 10, search } = query;

    const qb = this.putawayRepo.createQueryBuilder('putaway');

    if (search) {
      qb.where('putaway.product_sku_id::text LIKE :search OR putaway.warehouse_location_id::text LIKE :search', {
        search: `%${search}%`,
      });
    }

    qb.skip((page - 1) * limit).take(limit);

    const [data, total_record] = await qb.getManyAndCount();

    return {
      data,
      total_record,
      page,
      limit,
    };
  }
}
