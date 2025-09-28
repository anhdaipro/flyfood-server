import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { EmployeeEntity } from '@database/entities/employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { EmployeeSearchDto } from './dto/filter-search-employee.dto';
import { UsersService } from '@modules/users/users.service';
import * as bcrypt from 'bcrypt';
import { EmployeeRepository } from '@database/repositories/employee.reposity';
import { UsersRepository } from '@database/repositories/users.repository';
import { EmployeeRole } from '@common/constant/employee';
import { UserRole } from '@common/constant';
import { PaginatedResponse } from '@common/dto';
import { DataSource } from 'typeorm';
import { User } from '@database/entities/user.entity';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly employeeRepository: EmployeeRepository,
    private readonly userRepository: UsersRepository,
    private readonly userService: UsersService,
    private readonly dataSource: DataSource,
  ) {}

  async create(createEmployeeDto: CreateEmployeeDto): Promise<EmployeeEntity> {
    const {role_id, name, department_id, username, password} = createEmployeeDto;
    const userExist = await this.userRepository.findOne({
      where: { username },
    })

    if (userExist) {
      throw new BadRequestException('Username đã trùng');
    }
    const hashedPassword = await bcrypt.hash(createEmployeeDto.password, 10);
    return await this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(User);
      const employeeRepository = manager.getRepository(EmployeeEntity);
      // 1. Tạo user
      const userData = {
        username,
        password,
        email: createEmployeeDto.email,
        role_id: UserRole.STAFF,
        is_active: createEmployeeDto.is_active || false,
        hash_password: hashedPassword,
      };

      const user = userRepository.create(userData); // tạo instance
      const savedUser = await manager.save(user);       // save với manager

      // 2. Tạo employee
      const employee = employeeRepository.create({
        name,
        role_id,
        department_id,
        user_id: savedUser.id
      });
      await manager.save(employee);
      return employee;
    });
  }

  async findAllWithPaginationAndSearch(
    searchDto: EmployeeSearchDto,
  ): Promise<PaginatedResponse<EmployeeEntity>> {
    const { page, limit, sort_order } = searchDto;
    
    const skip = (page - 1) * limit;
    const take = limit;
    const sort_by = searchDto.sort_by || 'id';
    const queryBuilder = this.buildQueryBuilder(searchDto, sort_by, sort_order);
    const totalQueryBuilder = this.buildTotalQueryBuilder(searchDto);
    
    const totalItems = await totalQueryBuilder.getCount();
    const employees = await queryBuilder.skip(skip).take(take).getMany();
    return {
      list: employees,
      total_record: totalItems,
      limit,
    }
  }

  private buildQueryBuilder(
    searchDto: EmployeeSearchDto, 
    sortBy: string, 
    sortOrder: 'ASC' | 'DESC'
  ) {
    const queryBuilder = this.employeeRepository
      .createQueryBuilder('employee')
      .leftJoinAndSelect('employee.kitchen_group', 'kitchen_group')
      .leftJoinAndSelect('employee.user', 'user')
      .orderBy(`employee.${sortBy}`, sortOrder);

    const { whereConditions, parameters } = this.buildWhereConditions(searchDto);
    
    if (whereConditions.length > 0) {
      queryBuilder.where(`(${whereConditions.join(' AND ')})`, parameters);
    }

    return queryBuilder;
  }

  private buildTotalQueryBuilder(searchDto: EmployeeSearchDto) {
    const totalQueryBuilder = this.employeeRepository
      .createQueryBuilder('employee')
      .leftJoin('employee.kitchen_group', 'kitchen_group')
      .leftJoin('employee.user', 'user');

    const { whereConditions, parameters } = this.buildWhereConditions(searchDto);
    
    if (whereConditions.length > 0) {
      totalQueryBuilder.where(`(${whereConditions.join(' AND ')})`, parameters);
    }

    return totalQueryBuilder;
  }

  private buildWhereConditions(searchDto: EmployeeSearchDto): {
    whereConditions: string[];
    parameters: any;
  } {
    const whereConditions: string[] = [];
    const parameters: any = {};

    this.addSearchCondition(searchDto.search, whereConditions, parameters);
    this.addRoleFilter(searchDto.role, whereConditions, parameters);
    this.addKitchenGroupFilter(searchDto.department_id, whereConditions, parameters);

    this.addEmailFilter(searchDto.email, whereConditions, parameters);

    return { whereConditions, parameters };
  }

  private addSearchCondition(
    search: string | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (search) {
      whereConditions.push(
        '(employee.name ILIKE :search OR user.username ILIKE :search)'
      );
      parameters.search = `%${search}%`;
    }
  }

  private addRoleFilter(
    role: EmployeeRole | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (role) {
      whereConditions.push('employee.role = :role');
      parameters.role = role;
    }
  }

  private addKitchenGroupFilter(
    kitchenGroupId: number | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (kitchenGroupId) {
      whereConditions.push('employee.kitchen_group_id = :kitchen_group_id');
      parameters.kitchen_group_id = kitchenGroupId;
    }
  }

  private addActiveFilter(
    isActive: boolean | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (isActive !== undefined) {
      whereConditions.push('user.is_active = :is_active');
      parameters.is_active = isActive;
    }
  }

  private addEmailFilter(
    email: string | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (email) {
      whereConditions.push('user.email ILIKE :email');
      parameters.email = `%${email}%`;
    }
  }

  private addUserIdFilter(
    userId: number | undefined, 
    whereConditions: string[], 
    parameters: any
  ) {
    if (userId) {
      whereConditions.push('employee.user_id = :user_id');
      parameters.user_id = userId;
    }
  }

  async findOne(id: number): Promise<EmployeeEntity> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
      
    });

    if (!employee) {
      throw new NotFoundException(`Nhân viên với ID ${id} không tồn tại`);
    }

    return employee;
  }

  async findByUserId(userId: number): Promise<EmployeeEntity | null> {
    return await this.employeeRepository.findOne({
      where: { user_id: userId },
      relations: ['kitchen_group', 'user'],
    });
  }


  async update(id: number, updateEmployeeDto: UpdateEmployeeDto): Promise<EmployeeEntity> {
    const employee = await this.findOne(id);

    // Validate role if provided
    if (updateEmployeeDto.role_id && !Object.values(EmployeeRole).includes(updateEmployeeDto.role_id)) {
      throw new BadRequestException('Vai trò nhân viên không hợp lệ');
    }

    // Update employee basic info
    const updateData: any = {};
    if (updateEmployeeDto.name) updateData.name = updateEmployeeDto.name;
    if (updateEmployeeDto.role_id) updateData.role = updateEmployeeDto.role_id;
    if (updateEmployeeDto.department_id) updateData.kitchen_group_id = updateEmployeeDto.department_id;
    
    Object.assign(employee, updateData);
    await this.employeeRepository.save(employee);
    return employee; // Refresh relations
  }

  async activate(id: number): Promise<EmployeeEntity> {
    const employee = await this.findOne(id);
    const user = await this.userRepository.findOneBy({ id: employee.user_id });
    if (!user) {
      throw new BadRequestException('Nhân viên này không có tài khoản user');
    }
    user.is_active = true;
    await this.userRepository.save(user);
    return employee;
  }

  async deactivate(id: number): Promise<EmployeeEntity> {
    const employee = await this.findOne(id);
    const user = await this.userRepository.findOneBy({ id: employee.user_id });
    if (!user) {
      throw new BadRequestException('Nhân viên này không có tài khoản user');
    }
    user.is_active = false;
    await this.userRepository.save(user);
    return employee;
  }


  async getEmployeesByRole(role_id: EmployeeRole): Promise<EmployeeEntity[]> {
    return await this.employeeRepository.find({
      where: { role_id },
      relations: ['kitchen_group', 'user'],
      order: { name: 'ASC' },
    });
  }

  

  async getActiveEmployees(): Promise<EmployeeEntity[]> {
    return await this.employeeRepository
      .createQueryBuilder('employee')
      .leftJoinAndSelect('employee.kitchen_group', 'kitchen_group')
      .leftJoinAndSelect('employee.user', 'user')
      .where('user.is_active = :is_active', { is_active: true })
      .orderBy('employee.name', 'ASC')
      .getMany();
  }

  async getEmployeeStatistics(): Promise<any> {
    return await this.employeeRepository
      .createQueryBuilder('employee')
      .select([
        'role',
        'COUNT(*) as count',
      ])
      .groupBy('role')
      .getRawMany();
  }
}