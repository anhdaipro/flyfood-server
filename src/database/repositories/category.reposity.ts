import { CATEGORY_STATUS } from '@common/constant/category';
import { CategoryEntity } from '@database/entities/category.entity';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { DataSource, EntityManager, Not, Repository } from 'typeorm';

@Injectable()
export class CategoryRepository extends Repository<CategoryEntity> {
  constructor(readonly dataSource: DataSource, manager?: EntityManager) {
    super(CategoryEntity, manager || dataSource.createEntityManager());
  }

    async checkCodeAndNameExists(code: string, name: string, branch_id: number, id?: number): Promise<boolean> {
        const whereCondition = {
            status: Not(CATEGORY_STATUS.DELETED),
            code: code,
            branch_id,
            ...(id && {id})
        }
        const existingCategory = await this.findOne({
            where: whereCondition
        });

        if (existingCategory) {
            throw new HttpException('Tên hoặc mã code danh mục đã tồn tại', HttpStatus.BAD_REQUEST);
        }

        return true;
    }
  async checkParentExists(category: CategoryEntity, parentId?: number) {
        if(!parentId){
            return
        }
        const parentCategory = await this.findOneBy({
            id: parentId,
            status: CATEGORY_STATUS.ACTIVE,
        });

        if (!parentCategory) {
            throw new HttpException('Danh mục cha không tồn tại hoặc không hoạt động', HttpStatus.BAD_REQUEST);
        }
        category.path = parentCategory.path + parentCategory.id + ',';
    }

    async changeStatusOfChildCategories(id: number, INACTIVE: CATEGORY_STATUS, categoryRepository?: Repository<CategoryEntity>) {
        const repo = categoryRepository || this;

        const result = await repo
            .createQueryBuilder()
            .update(CategoryEntity)
            .set({ status: INACTIVE })
            .where('id = :id OR FIND_IN_SET(:id, path)', { id: id })
            .andWhere('status NOT IN (:...statuses)', { statuses: [CATEGORY_STATUS.DELETED] })
            .execute();

        return result;
    }

    async findOneActive(id: number) {
        return this.findOneBy({ id, status: CATEGORY_STATUS.ACTIVE });
    }
}