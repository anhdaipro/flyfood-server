import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { DepartmentEntity } from '@database/entities/department.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { DepartmentSearchDto } from './dto/department-search.dto';
import { BranchService } from '@modules/branches/branch.service';
import { DepartmentStatus } from '@common/constant/department';
import { PaginatedResponse } from '@common/dto';
import { DepartmentRepository } from '@database/repositories/department.reposity';
import { BranchEntity } from '@database/entities/branch.entity';

@Injectable()
export class DepartmentService {
  constructor(
    private readonly departmentRepository: DepartmentRepository,
    private readonly branchRepository: BranchService,
    private readonly branchService: BranchService,
  ) {}

  async create(createDepartmentDto: CreateDepartmentDto): Promise<DepartmentEntity> {
    // Validate branch_id exists
    const branch = await this.branchService.findOne(createDepartmentDto.branch_id);
    if (!branch) {
      throw new BadRequestException(`Chi nhánh với ID ${createDepartmentDto.branch_id} không tồn tại`);
    }

    // Check if department with same name in same branch exists
    const existingDepartment = await this.departmentRepository.findOne({
      where: { 
        name: createDepartmentDto.name, 
        branch_id: createDepartmentDto.branch_id 
      },
    });

    if (existingDepartment) {
      throw new ConflictException('Phòng ban với tên này đã tồn tại trong chi nhánh');
    }

    const department = this.departmentRepository.create({
      branch_id: createDepartmentDto.branch_id,
      name: createDepartmentDto.name,
      description: createDepartmentDto.description,
      status: createDepartmentDto.status || DepartmentStatus.ACTIVE,
    });

    return await this.departmentRepository.save(department);
  }

  async findAllWithPaginationAndSearch(
    searchDto: DepartmentSearchDto,
  ): Promise<PaginatedResponse<DepartmentEntity>> {
    const { page, limit, sort_order } = searchDto;
    const sort_by = searchDto.sort_by || 'id';
    const skip = (page - 1) * limit;
    const take = limit;
    
    const queryBuilder = this.buildQueryBuilder(searchDto, sort_by, sort_order);
    // const totalQueryBuilder = this.buildTotalQueryBuilder(searchDto);
    
    const totalItems = await queryBuilder.getCount();
    const departments = await queryBuilder.skip(skip).take(take).getRawMany();

    return{
      list: departments,
      total_record: totalItems,
      limit
    }
  }

  private buildQueryBuilder(
    searchDto: DepartmentSearchDto, 
    sortBy: string, 
    sortOrder: 'ASC' | 'DESC'
  ) {
    const queryBuilder = this.departmentRepository
      .createQueryBuilder('d')
      .leftJoin(BranchEntity, 'b', 'b.id = d.branch_id')
      .select([
        'd.id AS id',
        'd.name AS name',
        'd.description AS description',
        'd.status AS status',
        'd.created_at AS created_at',
        'd.updated_at AS updated_at',
        'b.id AS branch_id',
        'b.name AS branch_name',
      ])
      .orderBy(`d.${sortBy}`, sortOrder);

    const { whereConditions, parameters } = this.buildWhereConditions(searchDto);
    
    if (whereConditions.length > 0) {
      queryBuilder.where(`(${whereConditions.join(' AND ')})`, parameters);
    }

    return queryBuilder;
  }

  private buildTotalQueryBuilder(searchDto: DepartmentSearchDto) {
    const totalQueryBuilder = this.departmentRepository
      .createQueryBuilder('department')
      .leftJoin('department.branch', 'branch');

    const { whereConditions, parameters } = this.buildWhereConditions(searchDto);
    
    if (whereConditions.length > 0) {
      totalQueryBuilder.where(`(${whereConditions.join(' AND ')})`, parameters);
    }

    return totalQueryBuilder;
  }

  private buildWhereConditions(searchDto: DepartmentSearchDto): {
    whereConditions: string[];
    parameters: any;
  } {
    const whereConditions: string[] = [];
    const parameters: any = {};

    this.addSearchCondition(searchDto.search, whereConditions, parameters);
    this.addBranchFilter(searchDto.branch_id, whereConditions, parameters);
    this.addStatusFilter(searchDto.status, whereConditions, parameters);

    return { whereConditions, parameters };
  }

  private addSearchCondition(
    search: string | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (search) {
      whereConditions.push(
        '(department.name ILIKE :search OR department.description ILIKE :search)'
      );
      parameters.search = `%${search}%`;
    }
  }

  private addBranchFilter(
    branchId: number | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (branchId) {
      whereConditions.push('department.branch_id = :branch_id');
      parameters.branch_id = branchId;
    }
  }

  private addStatusFilter(
    status: DepartmentStatus | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (status !== undefined) {
      whereConditions.push('department.status = :status');
      parameters.status = status;
    }
  }

  async findOne(id: number): Promise<DepartmentEntity> {
    const department = await this.departmentRepository.findOne({
      where: { id },
    });

    if (!department) {
      throw new NotFoundException(`Phòng ban với ID ${id} không tồn tại`);
    }

    return department;
  }
  async findOneAndRelation(id: number): Promise<DepartmentEntity> {
    const department = await this.departmentRepository.findOne({
      where: { id },
    });

    if (!department) {
      throw new NotFoundException(`Phòng ban với ID ${id} không tồn tại`);
    }
    const branch = await this.branchRepository.findOne(department.branch_id);
    department.branch = branch
    return department;
  }

  async findByBranchId(branchId: number): Promise<DepartmentEntity[]> {
    return await this.departmentRepository.find({
      where: { branch_id: branchId },
      order: { name: 'ASC' },
    });
  }

  async findByName(name: string): Promise<DepartmentEntity | null> {
    return await this.departmentRepository.findOne({
      where: { name },
    });
  }

  async update(id: number, updateDepartmentDto: UpdateDepartmentDto): Promise<DepartmentEntity> {
    const department = await this.findOne(id);
    // Validate branch_id if provided
    if (updateDepartmentDto.branch_id && updateDepartmentDto.branch_id !== department.branch_id) {
      const branch = await this.branchService.findOne(updateDepartmentDto.branch_id);
      if (!branch) {
        throw new BadRequestException(`Chi nhánh với ID ${updateDepartmentDto.branch_id} không tồn tại`);
      }

      // Check if department name exists in new branch
      const existingDepartment = await this.departmentRepository.findOne({
        where: { 
          name: updateDepartmentDto.name || department.name,
          branch_id: updateDepartmentDto.branch_id 
        },
      });

      if (existingDepartment && existingDepartment.id !== id) {
        throw new ConflictException('Phòng ban với tên này đã tồn tại trong chi nhánh mới');
      }
    }


    Object.assign(department, updateDepartmentDto);
    return await this.departmentRepository.save(department);
  }

  async activate(id: number): Promise<DepartmentEntity> {
    const department = await this.findOne(id);
    department.status = DepartmentStatus.ACTIVE;
    return await this.departmentRepository.save(department);
  }

  async deactivate(id: number): Promise<DepartmentEntity> {
    const department = await this.findOne(id);
    department.status = DepartmentStatus.INACTIVE;
    return await this.departmentRepository.save(department);
  }

  async archive(id: number): Promise<DepartmentEntity> {
    const department = await this.findOne(id);
    department.status = DepartmentStatus.ARCHIVED;
    return await this.departmentRepository.save(department);
  }

  async remove(id: number): Promise<void> {
    const department = await this.findOne(id);
    
    // Since there's CASCADE DELETE on branch_id, just remove department
    // The database will handle the cascading if needed
    await this.departmentRepository.remove(department);
  }

  async getDepartmentsByBranch(branchId: number): Promise<DepartmentEntity[]> {
    return await this.departmentRepository.find({
      where: { branch_id: branchId, status: DepartmentStatus.ACTIVE },
      relations: ['branch'],
      order: { name: 'ASC' },
    });
  }

  async getActiveDepartments(): Promise<DepartmentEntity[]> {
    return await this.departmentRepository.find({
      where: { status: DepartmentStatus.ACTIVE },
      relations: ['branch'],
      order: { branch_id: 'ASC', name: 'ASC' },
    });
  }

  async getDepartmentStatistics(): Promise<any> {
    return await this.departmentRepository
      .createQueryBuilder('department')
      .select([
        'status',
        'COUNT(*) as count',
      ])
      .groupBy('status')
      .getRawMany();
  }

  async getDepartmentCountByBranch(branchId: number): Promise<number> {
    return await this.departmentRepository.count({
      where: { branch_id: branchId },
    });
  }

  async getDepartmentsWithEmployeeCount(): Promise<any> {
    return await this.departmentRepository
      .createQueryBuilder('department')
      .select([
        'department.id',
        'department.name',
        'department.branch_id',
        'COUNT(employees.id) as employee_count',
      ])
      .leftJoin('branch', 'branch', 'branch.id = department.branch_id')
      .leftJoin('employees', 'employees', 'employees.department_id = department.id') // Assuming employees table has department_id
      .groupBy('department.id, department.name, department.branch_id')
      .orderBy('employee_count', 'DESC')
      .getRawMany();
  }
}