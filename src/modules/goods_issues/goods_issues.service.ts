import { Injectable, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { Repository, In, DataSource } from 'typeorm';
import { GoodsIssueEntity } from '@database/entities/goods_issues.entity';
import { GoodsIssueItemEntity } from '@database/entities/goods_issue_items.entity';
import { GoodsIssueRepository } from '@database/repositories/goods_issues.reposity';
import { GoodsIssueItemRepository } from '@database/repositories/goods_issue_item.reposity';
import { CreateGoodsIssueDto } from './dto/create-goods-issue.dto';
import { WarehouseRepository } from '@database/repositories/warehouse.reposity';
import { EmployeeRepository } from '@database/repositories/employee.reposity';
import { generateUniqueCodeNo } from '@common/utils/func_help';
import * as moment from 'moment';
import { UpdateGoodsIssueDto } from './dto/update-goods-issue.dto';
import { QueryGoodsIssueDto } from './dto/query-goods-issue.dto';

@Injectable()
export class GoodsIssuesService {
  constructor(
    private readonly repo: GoodsIssueRepository,
    private readonly dataSource: DataSource,
    private readonly itemRepo: GoodsIssueItemRepository,
    private readonly warehouseRepository: WarehouseRepository,
    private readonly employeeRepository: EmployeeRepository,  
  ) {}

  async create(createGoodsIssueDto: CreateGoodsIssueDto): Promise<GoodsIssueEntity> {
    const { warehouse_id, employee_id, items, note } = createGoodsIssueDto;

    // 1. Check kho tồn tại
    const warehouse = await this.warehouseRepository.findOne({ where: { id: warehouse_id } });
    if (!warehouse) {
      throw new HttpException('Warehouse not found', HttpStatus.BAD_REQUEST);
    }

    // 2. Nếu có employee_id, check tồn tại
    if (employee_id) {
      const employee = await this.employeeRepository.findOne({ where: { id: employee_id } });
      if (!employee) {
        throw new HttpException('Employee not found', HttpStatus.BAD_REQUEST);
      }
    }

    // 3. Transaction: tạo phiếu + items
    return await this.dataSource.transaction(async (manager) => {
      const goodsIssueRepo = manager.getRepository(GoodsIssueEntity);
      const goodsIssueItemRepo = manager.getRepository(GoodsIssueItemEntity);

      // Nếu code_no không truyền, generate tự động
      const generatedCodeNo = await generateUniqueCodeNo('GI', goodsIssueRepo);

      const goodsIssue = goodsIssueRepo.create({
        code_no: generatedCodeNo,
        warehouse_id,
        employee_id,
        issue_date: moment().format('YYYY-MM-DD HH:mm:ss'),
        note,
      });

      // Lưu phiếu trước để lấy ID
      const savedGoodsIssue = await goodsIssueRepo.save(goodsIssue);

      // Tạo items
      const issueItems = items.map(item => {
        // Có thể check tồn tại product/unit ở đây nếu muốn
        return goodsIssueItemRepo.create({
          ...item,
          issue_id: savedGoodsIssue.id,
        });
      });

      // Lưu items trong transaction
      await goodsIssueItemRepo.save(issueItems);

      // Attach items vào phiếu trả về
      savedGoodsIssue.items = issueItems;

      return savedGoodsIssue;
    });
  }

  async update(id: number, dto: UpdateGoodsIssueDto): Promise<GoodsIssueEntity> {
  return await this.dataSource.transaction(async manager => {
    const goodsIssueRepo = manager.getRepository(GoodsIssueEntity);
    const goodsIssueItemRepo = manager.getRepository(GoodsIssueItemEntity);

    const existing = await goodsIssueRepo.findOne({ where: { id }, relations: ['items'] });
    if (!existing) throw new BadRequestException(`GoodsIssue with id ${id} not found`);

    // Check status = 2 -> không cho update
    if (existing.status === 2) {
      throw new BadRequestException('GoodsIssue has been accepted and cannot be updated');
    }

    // Update thông tin phiếu
    goodsIssueRepo.merge(existing, dto);
    Object.assign(existing, dto);
    await goodsIssueRepo.save(existing);

    // Nếu có items trong DTO
    if (dto.items.length) {
      for (const itemDto of dto.items) {
        const newItem = goodsIssueItemRepo.create({ ...itemDto, issue_id: existing.id });
        await goodsIssueItemRepo.save(newItem);
      }
    }

    return existing;
  });
}

  async remove(id: number): Promise<void> {
    const deleted = await this.repo.delete(id);
    if (deleted.affected === 0) throw new BadRequestException(`GoodsIssue with id ${id} not found`);
  }

  async findOne(id: number): Promise<GoodsIssueEntity> {
    const issue = await this.repo.findOne({ where: { id }, relations: ['items'] });
    if (!issue) throw new BadRequestException(`GoodsIssue with id ${id} not found`);
    return issue;
  }

  async findAll(query: QueryGoodsIssueDto) {
    const { page = 1, limit = 10, search } = query;
    const qb = this.repo.createQueryBuilder('gi').leftJoinAndSelect('gi.items', 'item');

    if (search) {
      qb.where('gi.code_no LIKE :search OR gi.warehouse_id::text LIKE :search', { search: `%${search}%` });
    }

    qb.skip((page - 1) * limit).take(limit);

    const [data, total_record] = await qb.getManyAndCount();
    return { data, total_record, page, limit };
  }
}
