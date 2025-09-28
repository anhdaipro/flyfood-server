import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
  Query,
  HttpCode,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { EmployeeSearchDto } from './dto/filter-search-employee.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiExtraModels,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { EmployeeEntity } from '@database/entities/employee.entity';

import { PaginatedResponse, PaginationDto } from '@common/dto';
import { EmployeeRole } from '@common/constant/employee';

@ApiTags('Quản lý nhân viên')
@ApiBearerAuth()
@ApiExtraModels(PaginationDto, EmployeeSearchDto)
@Controller('employees')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Tạo nhân viên mới',
    description: 'Tạo một nhân viên mới với thông tin cơ bản và tài khoản user (tùy chọn)' 
  })
  @ApiBody({ type: CreateEmployeeDto })
  @ApiResponse({
    status: 201,
    description: 'Nhân viên được tạo thành công',
    type: EmployeeEntity,
  })
  create(@Body() createEmployeeDto: CreateEmployeeDto) {
    return this.employeeService.create(createEmployeeDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Lấy danh sách nhân viên với phân trang và tìm kiếm',
    description: 'Trả về danh sách nhân viên với bộ lọc và phân trang' 
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Trang hiện tại',
    example: 1 
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Số lượng bản ghi mỗi trang',
    example: 10 
  })
  @ApiQuery({ 
    name: 'sort_by', 
    required: false, 
    description: 'Trường để sắp xếp',
    example: 'created_at' 
  })
  @ApiQuery({ 
    name: 'sort_order', 
    required: false, 
    description: 'Thứ tự sắp xếp (ASC/DESC)',
    example: 'DESC' 
  })
  @ApiQuery({ 
    name: 'search', 
    required: false, 
    description: 'Từ khóa tìm kiếm',
    example: 'Nguyễn' 
  })
  @ApiQuery({ 
    name: 'role', 
    required: false, 
    enum: EmployeeRole,
    description: 'Vai trò nhân viên',
    example: EmployeeRole.CHEF 
  })
  @ApiQuery({ 
    name: 'kitchen_group_id', 
    required: false, 
    description: 'ID nhóm bếp',
    example: 1 
  })
  @ApiQuery({ 
    name: 'is_active', 
    required: false, 
    description: 'Trạng thái hoạt động',
    example: true 
  })
  @ApiQuery({ 
    name: 'email', 
    required: false, 
    description: 'Email',
    example: 'employee@example.com' 
  })
  @ApiQuery({ 
    name: 'user_id', 
    required: false, 
    description: 'ID user liên kết',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách nhân viên phân trang',
    type: PaginatedResponse<EmployeeEntity>,
  })
  async findAll(
    @Query(ValidationPipe) paginationDto: PaginationDto,
    @Query(ValidationPipe) searchDto: EmployeeSearchDto,
  ): Promise<PaginatedResponse<EmployeeEntity>> {
    return await this.employeeService.findAllWithPaginationAndSearch(searchDto);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Lấy thông tin nhân viên theo ID',
    description: 'Trả về thông tin chi tiết của nhân viên theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của nhân viên',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin nhân viên',
    type: EmployeeEntity,
  })
  @ApiResponse({ status: 404, description: 'Nhân viên không tồn tại' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.employeeService.findOne(id);
  }

  @Get('user/:user_id')
  @ApiOperation({ 
    summary: 'Lấy thông tin nhân viên theo user_id',
    description: 'Trả về thông tin nhân viên theo ID user' 
  })
  @ApiParam({ 
    name: 'user_id', 
    description: 'ID của user',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin nhân viên',
    type: EmployeeEntity,
  })
  @ApiResponse({ status: 404, description: 'Nhân viên không tồn tại' })
  async findByUserId(@Param('user_id', ParseIntPipe) userId: number) {
    const employee = await this.employeeService.findByUserId(userId);
    return employee;
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Cập nhật thông tin nhân viên',
    description: 'Cập nhật thông tin nhân viên theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của nhân viên',
    example: 1 
  })
  @ApiBody({ type: UpdateEmployeeDto })
  @ApiResponse({
    status: 200,
    description: 'Nhân viên được cập nhật thành công',
    type: EmployeeEntity,
  })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
  @ApiResponse({ status: 404, description: 'Nhân viên không tồn tại' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmployeeDto: UpdateEmployeeDto,
  ) {
    return this.employeeService.update(id, updateEmployeeDto);
  }

  @Patch(':id/activate')
  @ApiOperation({ 
    summary: 'Kích hoạt tài khoản nhân viên',
    description: 'Kích hoạt tài khoản user của nhân viên' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của nhân viên',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Tài khoản nhân viên được kích hoạt',
    type: EmployeeEntity,
  })
  @ApiResponse({ status: 400, description: 'Nhân viên không có tài khoản user' })
  @ApiResponse({ status: 404, description: 'Nhân viên không tồn tại' })
  async activate(@Param('id', ParseIntPipe) id: number) {
    return await this.employeeService.activate(id);
  }

  @Patch(':id/deactivate')
  @ApiOperation({ 
    summary: 'Vô hiệu hóa tài khoản nhân viên',
    description: 'Vô hiệu hóa tài khoản user của nhân viên' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của nhân viên',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Tài khoản nhân viên được vô hiệu hóa',
    type: EmployeeEntity,
  })
  @ApiResponse({ status: 400, description: 'Nhân viên không có tài khoản user' })
  @ApiResponse({ status: 404, description: 'Nhân viên không tồn tại' })
  async deactivate(@Param('id', ParseIntPipe) id: number) {
    return await this.employeeService.deactivate(id);
  }


  @Get('statistics')
  @ApiOperation({ 
    summary: 'Thống kê nhân viên theo vai trò',
    description: 'Trả về thống kê số lượng nhân viên theo từng vai trò' 
  })
  @ApiResponse({
    status: 200,
    description: 'Thống kê nhân viên',
    type: [Object],
  })
  getStatistics() {
    return this.employeeService.getEmployeeStatistics();
  }

  @Get('role/:role/list')
  @ApiOperation({ 
    summary: 'Danh sách nhân viên theo vai trò (không phân trang)',
    description: 'Trả về toàn bộ danh sách nhân viên theo vai trò cụ thể' 
  })
  @ApiParam({ 
    name: 'role', 
    description: 'Vai trò nhân viên',
    enum: EmployeeRole,
    example: EmployeeRole.CHEF 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách nhân viên theo vai trò',
    type: [EmployeeEntity],
  })
  getEmployeesByRole(@Param('role') role: EmployeeRole) {
    return this.employeeService.getEmployeesByRole(role);
  }
}