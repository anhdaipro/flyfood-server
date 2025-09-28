import { ATTRIBUTE_STATUS } from '@common/constant/attribute';
import { AttributeEntity } from '@database/entities/attribute.entity';
import { AttributeOptionEntity } from '@database/entities/attribute_option.entity';
import { AttributeListDto } from '@modules/attributes/dto/attribute-list.dto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { DataSource, FindOptionsWhere, In, Repository } from 'typeorm';

@Injectable()
export class AttributeRepository extends Repository<AttributeEntity> {
  constructor(readonly dataSource: DataSource) {
    super(AttributeEntity, dataSource.createEntityManager());
  }

  async findActive(where: FindOptionsWhere<AttributeEntity>) {
        return this.findBy({ ...where, status: ATTRIBUTE_STATUS.ACTIVE });
    }

    async checkAttributeActive(attributeIds: number[], status?: ATTRIBUTE_STATUS) {
        const attributes = await this.find({
            where: { id: In(attributeIds), status: status ? ATTRIBUTE_STATUS.ACTIVE : undefined },
        });

        if (attributes.length !== attributeIds.length) {
            throw new HttpException('Danh sách thuộc tính không hợp lệ', HttpStatus.BAD_REQUEST);
        }

        return attributes;
    }

    async getListAttributes(dto: AttributeListDto) {
        const { type, status, is_filterable, key_search, page, limit } = dto;
        // base query
        const skip = (page - 1) * limit;
      const qb = this.createQueryBuilder('a')

      // filter status
      if (status > -1) {
        qb.andWhere('a.status = :status', { status });
      }

      // filter type
      if (type > -1) {
        qb.andWhere('a.type = :type', { type });
      }

      // filter is_filterable
      if (is_filterable > -1) {
        qb.andWhere('a.is_filterable = :is_filterable', { is_filterable });
      }

      // search
      if (key_search && key_search.trim() !== '') {
        qb.andWhere(
          '(a.name ILIKE :search OR a.normalized_value ILIKE :search)',
          { search: `%${key_search}%` },
        );
      }

      // order
      qb.orderBy('a.id', 'DESC');

      // lấy tổng số bản ghi
      const total_record = await qb.getCount();

      // phân trang
      const data = await qb
        .skip(skip)
        .take(limit)
        .getMany();

      // thêm total_option cho từng attribute
      // const dataWithOptions = await Promise.all(
      //   data.map(async (attr) => {
      //     const total_option = await this.dataSource.getRepository(AttributeOptionEntity).count({
      //       where: { attribute_id: attr.id },
      //     });
      //     return { ...attr, total_option };
      //   }),
      // );

      return {
        total_record,
        data,
      };
    }

    async getAttributeAndAttributeOptionByAttributeId(attributeIds: number[], branch_id: number, status?: number) {
        const attributeAndAttributeOptionQuery = this.createQueryBuilder('attribute')
            .leftJoinAndMapMany(
                'attribute.attribute_options',
                AttributeOptionEntity,
                'attribute_options',
                'attribute.id = attribute_options.attribute_id ',
            )
            .where('attribute.branch_id =:branch_id AND attribute.id IN (:attribute_ids)', {
                branch_id: branch_id,
                attribute_ids: attributeIds,
            });

            if(status){
                if (status > -1) attributeAndAttributeOptionQuery.andWhere('attribute.status = :status', { status: status });

            if (status === -1) attributeAndAttributeOptionQuery.andWhere('attribute.status != :status', { status: ATTRIBUTE_STATUS.DELETED });
            }

        const attributeAndAttributeOptions = (await attributeAndAttributeOptionQuery.getMany());
        return attributeAndAttributeOptions;
    }
}