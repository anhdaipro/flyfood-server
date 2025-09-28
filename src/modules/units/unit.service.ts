import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository, ILike } from 'typeorm';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { QueryUnitDto } from './dto/query-unit.dto';
import { UnitRepository } from '@database/repositories/unit.reposity';

@Injectable()
export class UnitService {
  constructor(
    private readonly repo: UnitRepository,
  ) {}

  async findAll(query: QueryUnitDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;

    const where = query.keyword
      ? [{ code: ILike(`%${query.keyword}%`) }, { name: ILike(`%${query.keyword}%`) }]
      : {};

    const [data, total] = await this.repo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'DESC' },
    });

    return { data, total_record: total, page, limit };
  }

  async create(dto: CreateUnitDto) {
    const entity = this.repo.create(dto);
    return await this.repo.save(entity);
  }

  async update(id: number, dto: UpdateUnitDto) {
    const unit = await this.repo.findOne({ where: { id } });
    if (!unit) throw new NotFoundException('Unit not found');
    this.repo.merge(unit, dto);
    return await this.repo.save(unit);
  }

  async remove(id: number) {
    const unit = await this.repo.findOne({ where: { id } });
    if (!unit) throw new NotFoundException('Unit not found');
    await this.repo.remove(unit);
    return { message: 'Deleted successfully' };
  }
}
