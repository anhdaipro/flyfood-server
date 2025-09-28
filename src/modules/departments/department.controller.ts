import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  HttpCode,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { DepartmentService } from './department.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { DepartmentSearchDto } from './dto/department-search.dto';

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
import { DepartmentEntity } from '@database/entities/department.entity';
import { PaginatedResponse } from '@common/dto';
import { DepartmentStatus } from '@common/constant/department';
import { ActionName } from '@common/decorators';

@ApiTags('Quản lý phòng ban')
@ApiBearerAuth()
@ApiExtraModels(DepartmentSearchDto)
@Controller('departments')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Tạo phòng ban mới',
    description: 'Tạo một phòng ban mới thuộc về một chi nhánh' 
  })
  @ApiBody({ type: CreateDepartmentDto })
  @ApiResponse({
    status: 201,
    description: 'Phòng ban được tạo thành công',
    type: DepartmentEntity,
  })
  @ActionName('create', 'Tạo phòng ban')
  create(@Body() createDepartmentDto: CreateDepartmentDto) {
    return this.departmentService.create(createDepartmentDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Lấy danh sách phòng ban với phân trang và tìm kiếm',
    description: 'Trả về danh sách phòng ban với bộ lọc và phân trang' 
  })
  
  @ApiResponse({
    status: 200,
    description: 'Danh sách phòng ban phân trang',
    type: PaginatedResponse<DepartmentEntity>,
  })
  @ActionName('findAll', 'Lấy danh sách phòng ban')
  async findAll(
    @Query(ValidationPipe) searchDto: DepartmentSearchDto,
  ): Promise<PaginatedResponse<DepartmentEntity>> {
    return await this.departmentService.findAllWithPaginationAndSearch(searchDto);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Lấy thông tin phòng ban theo ID',
    description: 'Trả về thông tin chi tiết của phòng ban theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của phòng ban',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin phòng ban',
    type: DepartmentEntity,
  })
  @ApiResponse({ status: 404, description: 'Phòng ban không tồn tại' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.departmentService.findOne(id);
  }

  @Get('branch/:branch_id')
  @ApiOperation({ 
    summary: 'Lấy danh sách phòng ban theo chi nhánh',
    description: 'Trả về danh sách phòng ban của một chi nhánh cụ thể' 
  })
  @ApiParam({ 
    name: 'branch_id', 
    description: 'ID chi nhánh',
    example: 1 
  })
  
  @ApiResponse({
    status: 200,
    description: 'Danh sách phòng ban của chi nhánh',
    type: PaginatedResponse<DepartmentEntity>,
  })
  async findByBranchId(
    @Param('branch_id', ParseIntPipe) branchId: number,
    @Query(ValidationPipe) searchDto: DepartmentSearchDto,
  ) {
    const mergedSearchDto: DepartmentSearchDto = { 
      ...searchDto, 
      branch_id: branchId 
    };
    return await this.departmentService.findAllWithPaginationAndSearch(mergedSearchDto);
  }

  @Get('name/:name')
  @ApiOperation({ 
    summary: 'Lấy thông tin phòng ban theo tên',
    description: 'Trả về thông tin phòng ban theo tên' 
  })
  @ApiParam({ 
    name: 'name', 
    description: 'Tên phòng ban',
    example: 'Phòng Kế toán' 
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin phòng ban',
    type: DepartmentEntity,
  })
  @ApiResponse({ status: 404, description: 'Phòng ban không tồn tại' })
  async findByName(@Param('name') name: string) {
    const department = await this.departmentService.findByName(name);
    return department;
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Cập nhật thông tin phòng ban',
    description: 'Cập nhật thông tin phòng ban theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của phòng ban',
    example: 1 
  })
  @ApiBody({ type: UpdateDepartmentDto })
  @ApiResponse({
    status: 200,
    description: 'Phòng ban được cập nhật thành công',
    type: DepartmentEntity,
  })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
  @ApiResponse({ status: 404, description: 'Phòng ban không tồn tại' })
  @ApiResponse({ status: 409, description: 'Phòng ban đã tồn tại' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
  ) {
    return this.departmentService.update(id, updateDepartmentDto);
  }

  @Patch(':id/activate')
  @ApiOperation({ 
    summary: 'Kích hoạt phòng ban',
    description: 'Đặt trạng thái phòng ban thành ACTIVE' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của phòng ban',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Phòng ban được kích hoạt',
    type: DepartmentEntity,
  })
  @ApiResponse({ status: 404, description: 'Phòng ban không tồn tại' })
  async activate(@Param('id', ParseIntPipe) id: number) {
    return await this.departmentService.activate(id);
  }

  @Patch(':id/deactivate')
  @ApiOperation({ 
    summary: 'Vô hiệu hóa phòng ban',
    description: 'Đặt trạng thái phòng ban thành INACTIVE' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của phòng ban',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Phòng ban được vô hiệu hóa',
    type: DepartmentEntity,
  })
  @ApiResponse({ status: 404, description: 'Phòng ban không tồn tại' })
  async deactivate(@Param('id', ParseIntPipe) id: number) {
    return await this.departmentService.deactivate(id);
  }

  @Patch(':id/archive')
  @ApiOperation({ 
    summary: 'Lưu trữ phòng ban',
    description: 'Đặt trạng thái phòng ban thành ARCHIVED' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của phòng ban',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Phòng ban được lưu trữ',
    type: DepartmentEntity,
  })
  @ApiResponse({ status: 404, description: 'Phòng ban không tồn tại' })
  async archive(@Param('id', ParseIntPipe) id: number) {
    return await this.departmentService.archive(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ 
    summary: 'Xóa phòng ban',
    description: 'Xóa phòng ban (CASCADE DELETE sẽ xử lý các liên kết)' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của phòng ban',
    example: 1 
  })
  @ApiResponse({
    status: 204,
    description: 'Phòng ban được xóa thành công',
  })
  @ApiResponse({ status: 404, description: 'Phòng ban không tồn tại' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.departmentService.remove(id);
  }

  @Get('branch/:branch_id/list')
  @ApiOperation({ 
    summary: 'Danh sách phòng ban theo chi nhánh (không phân trang)',
    description: 'Trả về toàn bộ danh sách phòng ban của một chi nhánh' 
  })
  @ApiParam({ 
    name: 'branch_id', 
    description: 'ID chi nhánh',
    example: 1 
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    enum: DepartmentStatus,
    description: 'Trạng thái phòng ban',
    example: DepartmentStatus.ACTIVE 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách phòng ban của chi nhánh',
    type: [DepartmentEntity],
  })
  async getDepartmentsByBranch(
    @Param('branch_id', ParseIntPipe) branchId: number,
    @Query('status') status?: DepartmentStatus,
  ) {
    if (status !== undefined) {
      return await this.departmentService.findByBranchId(branchId).then(depts => 
        depts.filter(dept => dept.status === status)
      );
    }
    return await this.departmentService.getDepartmentsByBranch(branchId);
  }

  @Get('statistics')
  @ApiOperation({ 
    summary: 'Thống kê phòng ban theo trạng thái',
    description: 'Trả về thống kê số lượng phòng ban theo từng trạng thái' 
  })
  @ApiResponse({
    status: 200,
    description: 'Thống kê phòng ban',
    type: [Object],
  })
  getStatistics() {
    return this.departmentService.getDepartmentStatistics();
  }

  @Get('branch/:branch_id/count')
  @ApiOperation({ 
    summary: 'Đếm số phòng ban theo chi nhánh',
    description: 'Trả về số lượng phòng ban của một chi nhánh' 
  })
  @ApiParam({ 
    name: 'branch_id', 
    description: 'ID chi nhánh',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Số lượng phòng ban',
    type: Number,
  })
  async getDepartmentCountByBranch(@Param('branch_id', ParseIntPipe) branchId: number) {
    return await this.departmentService.getDepartmentCountByBranch(branchId);
  }

  @Get('with-employee-count')
  @ApiOperation({ 
    summary: 'Danh sách phòng ban với số lượng nhân viên',
    description: 'Trả về danh sách phòng ban kèm theo số lượng nhân viên' 
  })
  @ApiQuery({ 
    name: 'branch_id', 
    required: false, 
    description: 'ID chi nhánh (lọc theo chi nhánh)',
    example: 1 
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    enum: DepartmentStatus,
    description: 'Trạng thái phòng ban',
    example: DepartmentStatus.ACTIVE 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách phòng ban với số lượng nhân viên',
    type: [Object],
  })
  async getDepartmentsWithEmployeeCount(
    @Query('branch_id') branchId?: number,
    @Query('status') status?: DepartmentStatus,
  ) {
    let query = await this.departmentService.getDepartmentsWithEmployeeCount();
    
    if (branchId) {
      query = query.filter(item => parseInt(item.department_branch_id) === branchId);
    }
    
    if (status !== undefined) {
      query = query.filter(item => parseInt(item.department_status) === status);
    }
    
    return query;
  }
}