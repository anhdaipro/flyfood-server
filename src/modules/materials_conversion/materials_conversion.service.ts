import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MaterialsConversionEntity } from '@database/entities/materials_conversion.entity';
import { CreateMaterialsConversionDto } from './dto/create-materials-conversion.dto';
import { UpdateMaterialsConversionDto } from './dto/update-materials-conversion.dto';
import { QueryMaterialsConversionDto } from './dto/query-materials-conversion.dto';

@Injectable()
export class MaterialsConversionService {
  constructor(
    @InjectRepository(MaterialsConversionEntity)
    private readonly repo: Repository<MaterialsConversionEntity>,
  ) {}

  async create(dto: CreateMaterialsConversionDto): Promise<MaterialsConversionEntity> {
    const entity = this.repo.create(dto);
    await this.repo.save(entity);
    return entity
  }

  async update(id: number, dto: UpdateMaterialsConversionDto): Promise<MaterialsConversionEntity> {
    const existing = await this.repo.preload({ id, ...dto });
    if (!existing) throw new BadRequestException(`MaterialsConversion with id ${id} does not exist`);
    return this.repo.save(existing);
  }

  async remove(id: number): Promise<void> {
    const deleted = await this.repo.delete(id);
    if (deleted.affected === 0) throw new BadRequestException(`MaterialsConversion with id ${id} does not exist`);
  }

  findOne(id: number): Promise<MaterialsConversionEntity | null> {
    return this.repo.findOneBy({ id });
  }

  async findAll(query: QueryMaterialsConversionDto) {
    const { page = 1, limit = 10, search } = query;
    const qb = this.repo.createQueryBuilder('mc');

    if (search) {
      qb.where(
        'mc.product_id::text LIKE :search OR mc.from_unit_id::text LIKE :search OR mc.to_unit_id::text LIKE :search',
        { search: `%${search}%` },
      );
    }

    qb.skip((page - 1) * limit).take(limit);

    const [data, total_record] = await qb.getManyAndCount();

    return { data, total_record, page, limit };
  }
}
