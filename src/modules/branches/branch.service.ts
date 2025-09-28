import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { BranchEntity } from '@database/entities/branch.entity';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { BranchSearchDto } from './dto/filter-search.dto';
import { BranchRepository } from '@database/repositories/branch.reposity';

@Injectable()
export class BranchService {
  constructor(
    
    private readonly branchRepository: BranchRepository,
  ) {}

  async create(createBranchDto: CreateBranchDto): Promise<BranchEntity> {
    // Check if branch with same name exists
    const existingBranch = await this.branchRepository.findOne({
      where: { name: createBranchDto.name },
    });

    if (existingBranch) {
      throw new ConflictException('Chi nhánh với tên này đã tồn tại');
    }

    const branch = this.branchRepository.create({
      name: createBranchDto.name,
      address: createBranchDto.address,
      status: createBranchDto.status || 0,
      phone: createBranchDto.phone || '',
      description: createBranchDto.description,
    });

    return await this.branchRepository.save(branch);
  }

  async findAllWithPaginationAndSearch(
    searchDto: BranchSearchDto,
  ): Promise<BranchEntity[]> {
    const sort_by = searchDto.sort_by || 'id';
    const queryBuilder = this.buildQueryBuilder(searchDto, sort_by);
    const branches = await queryBuilder.getMany();

    return branches;
  }

  private buildQueryBuilder(
    searchDto: BranchSearchDto, 
    sortBy: string, 
  ) {
    const queryBuilder = this.branchRepository
      .createQueryBuilder('branch')
      .orderBy(`branch.${sortBy}`, "DESC");

    const { whereConditions, parameters } = this.buildWhereConditions(searchDto);
    
    if (whereConditions.length > 0) {
      queryBuilder.where(`(${whereConditions.join(' AND ')})`, parameters);
    }

    return queryBuilder;
  }

  private buildWhereConditions(searchDto: BranchSearchDto): {
    whereConditions: string[];
    parameters: any;
  } {
    const whereConditions: string[] = [];
    const parameters: any = {};

    this.addSearchCondition(searchDto.search, whereConditions, parameters);
    this.addStatusFilter(searchDto.status, whereConditions, parameters);
    this.addPhoneFilter(searchDto.phone, whereConditions, parameters);

    return { whereConditions, parameters };
  }

  private addSearchCondition(
    search: string | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (search) {
      whereConditions.push(
        '(branch.name ILIKE :search OR branch.address ILIKE :search OR branch.description ILIKE :search)'
      );
      parameters.search = `%${search}%`;
    }
  }

  private addStatusFilter(
    status: number | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (status !== undefined) {
      whereConditions.push('branch.status = :status');
      parameters.status = status;
    }
  }

  private addPhoneFilter(
    phone: string | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (phone) {
      whereConditions.push('branch.phone ILIKE :phone');
      parameters.phone = `%${phone}%`;
    }
  }


  async findOne(id: number): Promise<BranchEntity> {
    const branch = await this.branchRepository.findOne({
      where: { id },
    });

    if (!branch) {
      throw new NotFoundException(`Chi nhánh với ID ${id} không tồn tại`);
    }

    return branch;
  }

  async findByName(name: string): Promise<BranchEntity | null> {
    return await this.branchRepository.findOne({
      where: { name },
    });
  }

  async update(id: number, updateBranchDto: UpdateBranchDto): Promise<BranchEntity> {
    const branch = await this.findOne(id);

    // Check if new name exists (if changed)
    if (updateBranchDto.name && updateBranchDto.name !== branch.name) {
      const existingBranch = await this.branchRepository.findOne({
        where: { name: updateBranchDto.name },
      });

      if (existingBranch) {
        throw new ConflictException('Chi nhánh với tên mới đã tồn tại');
      }
    }

    const updateData: any = {};
    if (updateBranchDto.name) updateData.name = updateBranchDto.name;
    if (updateBranchDto.address !== undefined) updateData.address = updateBranchDto.address;
    if (updateBranchDto.status !== undefined) updateData.status = updateBranchDto.status;
    if (updateBranchDto.phone !== undefined) updateData.phone = updateBranchDto.phone;
    if (updateBranchDto.description !== undefined) updateData.description = updateBranchDto.description;

    Object.assign(branch, updateData);
    return await this.branchRepository.save(branch);
  }

  async activate(id: number): Promise<BranchEntity> {
    const branch = await this.findOne(id);
    branch.status = 1;
    return await this.branchRepository.save(branch);
  }

  async deactivate(id: number): Promise<BranchEntity> {
    const branch = await this.findOne(id);
    branch.status = 0;
    return await this.branchRepository.save(branch);
  }

  async remove(id: number): Promise<void> {
    const branch = await this.findOne(id);
    await this.branchRepository.remove(branch);
  }

  async getActiveBranches(): Promise<BranchEntity[]> {
    return await this.branchRepository.find({
      where: { status: 1 },
      order: { name: 'ASC' },
    });
  }

  async getBranchStatistics(): Promise<any> {
    return await this.branchRepository
      .createQueryBuilder('branch')
      .select([
        'status',
        'COUNT(*) as count',
      ])
      .groupBy('status')
      .getRawMany();
  }

  async getBranchCount(): Promise<number> {
    return await this.branchRepository.count();
  }
}