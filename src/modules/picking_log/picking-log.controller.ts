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
import { PickingLogService } from './picking-log.service';
import { CreatePickingLogDto } from './dto/create-picking-log.dto';
import { UpdatePickingLogDto } from './dto/update-picking-log.dto';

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
import { PickingActionType, PickingLogEntity, PickingStatus } from '@database/entities/picking_log.entity';
import { PaginatedResponse, PaginationDto, SortOrder } from '@common/dto';
import { PickingLogSearchDto } from './dto/filter-search-picking-log.dto';
import { PickingLogPanigationResponse } from './response/picking-log-pagination.response';

@ApiTags('Quản lý log picking')
@ApiBearerAuth()
@Controller('picking-logs')
export class PickingLogController {
  constructor(private readonly pickingLogService: PickingLogService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Tạo log picking mới',
    description: 'Tạo một bản ghi log picking mới cho đơn hàng' 
  })
  @ApiBody({ type: CreatePickingLogDto })
  @ApiResponse({
    status: 201,
    description: 'Log picking được tạo thành công',
    type: PickingLogEntity,
  })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
  create(@Body() createPickingLogDto: CreatePickingLogDto) {
    return this.pickingLogService.create(createPickingLogDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Lấy danh sách log picking với phân trang và tìm kiếm',
    description: 'Trả về danh sách log picking với bộ lọc và phân trang' 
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
    name: 'sortBy', 
    required: false, 
    description: 'Trường để sắp xếp',
    example: 'pickedAt' 
  })
  @ApiQuery({ 
    name: 'sortOrder', 
    required: false, 
    description: 'Thứ tự sắp xếp (ASC/DESC)',
    example: 'DESC' 
  })
  @ApiQuery({ 
    name: 'search', 
    required: false, 
    description: 'Từ khóa tìm kiếm',
    example: 'ORDER-2024' 
  })
  @ApiQuery({ 
    name: 'orderId', 
    required: false, 
    description: 'ID đơn hàng',
    example: 1 
  })
  @ApiQuery({ 
    name: 'productId', 
    required: false, 
    description: 'ID sản phẩm',
    example: 1 
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    enum: PickingStatus,
    description: 'Trạng thái picking',
    example: PickingStatus.PENDING 
  })
  @ApiQuery({ 
    name: 'actionType', 
    required: false, 
    enum: PickingActionType,
    description: 'Loại hành động picking',
    example: PickingActionType.PICK 
  })
  @ApiQuery({ 
    name: 'pickedAtFrom', 
    required: false, 
    description: 'Ngày picking từ (YYYY-MM-DD)',
    example: '2024-01-01' 
  })
  @ApiQuery({ 
    name: 'pickedAtTo', 
    required: false, 
    description: 'Ngày picking đến (YYYY-MM-DD)',
    example: '2024-12-31' 
  })
  @ApiQuery({ 
    name: 'minQuantity', 
    required: false, 
    description: 'Số lượng tối thiểu',
    example: 1 
  })
  @ApiQuery({ 
    name: 'maxQuantity', 
    required: false, 
    description: 'Số lượng tối đa',
    example: 100 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách log picking phân trang',
    type: PickingLogPanigationResponse,
  })
  async findAll(
    @Query(ValidationPipe) searchDto: PickingLogSearchDto,
  ): Promise<PickingLogPanigationResponse> {
    return await this.pickingLogService.findAllWithPaginationAndSearch(searchDto);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Lấy thông tin log picking theo ID',
    description: 'Trả về thông tin chi tiết của log picking theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của log picking',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin log picking',
    type: PickingLogEntity,
  })
  @ApiResponse({ status: 404, description: 'Log picking không tồn tại' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pickingLogService.findOne(id);
  }

  @Get('employee/:employeeId')
  @ApiOperation({ 
    summary: 'Lấy danh sách log picking theo nhân viên',
    description: 'Trả về danh sách log picking của một nhân viên cụ thể' 
  })
  @ApiParam({ 
    name: 'employeeId', 
    description: 'ID nhân viên',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách log picking của nhân viên',
    type: PickingLogPanigationResponse,
  })
  async findByEmployeeId(
    @Param('employeeId', ParseIntPipe) employeeId: number,
  ) {
    const searchDto: PickingLogSearchDto = { picked_by: employeeId, page: 1, limit: 10, sort_order: SortOrder.DESC };
    return await this.pickingLogService.findAllWithPaginationAndSearch(searchDto);
  }

  @Get('status/:status')
  @ApiOperation({ 
    summary: 'Lấy danh sách log picking theo trạng thái',
    description: 'Trả về danh sách log picking theo trạng thái' 
  })
  @ApiParam({ 
    name: 'status', 
    description: 'Trạng thái picking',
    enum: PickingStatus,
    example: PickingStatus.PENDING 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách log picking theo trạng thái',
    type: PickingLogPanigationResponse,
  })
  async getByStatus(
    @Param('status') status: PickingStatus,
    @Query(ValidationPipe) paginationDto: PaginationDto,
  ) {
    const searchDto: PickingLogSearchDto = { status,...paginationDto };
    return await this.pickingLogService.findAllWithPaginationAndSearch(searchDto);
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Cập nhật thông tin log picking',
    description: 'Cập nhật thông tin của log picking theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của log picking',
    example: 1 
  })
  @ApiBody({ type: UpdatePickingLogDto })
  @ApiResponse({
    status: 200,
    description: 'Log picking được cập nhật thành công',
    type: PickingLogEntity,
  })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
  @ApiResponse({ status: 404, description: 'Log picking không tồn tại' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePickingLogDto: UpdatePickingLogDto,
  ) {
    return this.pickingLogService.update(id, updatePickingLogDto);
  }

  @Patch(':id/complete')
  @ApiOperation({ 
    summary: 'Hoàn thành log picking',
    description: 'Đánh dấu log picking là đã hoàn thành' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của log picking',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Log picking được hoàn thành',
    type: PickingLogEntity,
  })
  @ApiResponse({ status: 409, description: 'Log picking đã được hoàn thành' })
  async complete(@Param('id', ParseIntPipe) id: number) {
    return await this.pickingLogService.completePicking(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ 
    summary: 'Hủy log picking',
    description: 'Hủy log picking' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của log picking',
    example: 1 
  })
  
  @ApiResponse({
    status: 200,
    description: 'Log picking được hủy',
    type: PickingLogEntity,
  })
  @ApiResponse({ status: 409, description: 'Log picking đã bị hủy' })
  async cancel(
    @Param('id', ParseIntPipe) id: number,
    @Query('reason') reason?: string,
  ) {
    return await this.pickingLogService.cancelPicking(id, reason);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ 
    summary: 'Xóa log picking',
    description: 'Xóa log picking theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của log picking',
    example: 1 
  })
  @ApiResponse({
    status: 204,
    description: 'Log picking được xóa thành công',
  })
  @ApiResponse({ status: 404, description: 'Log picking không tồn tại' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.pickingLogService.remove(id);
  }

  @Get('order/:orderId/summary')
  @ApiOperation({ 
    summary: 'Tổng hợp picking theo đơn hàng',
    description: 'Trả về thống kê picking theo sản phẩm cho một đơn hàng' 
  })
  @ApiParam({ 
    name: 'orderId', 
    description: 'ID đơn hàng',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Tổng hợp picking theo đơn hàng',
    type: [Object],
  })
  getOrderSummary(@Param('orderId', ParseIntPipe) orderId: number) {
    return this.pickingLogService.getPickingSummaryByOrder(orderId);
  }

  @Get('employee/:employeeId/performance')
  @ApiOperation({ 
    summary: 'Hiệu suất picking theo nhân viên',
    description: 'Trả về thống kê hiệu suất picking của nhân viên theo ngày' 
  })
  @ApiParam({ 
    name: 'employeeId', 
    description: 'ID nhân viên',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Hiệu suất picking theo nhân viên',
    type: [Object],
  })
    getEmployeePerformance(
    @Param('employeeId', ParseIntPipe) employeeId: number,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.pickingLogService.getPickingPerformanceByEmployee(employeeId, fromDate, toDate);
  }
}