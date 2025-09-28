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
import { BatchService } from './batch.service';
import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';
import { BatchSearchDto } from './dto/filter-search.dto';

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
import { BatchEntity } from '@database/entities/batches.entity';
import { PaginatedResponse, PaginationDto } from '@common/dto';
import { BatchPanigationResponse } from './response/batch-panigation.response';

@ApiTags('Quản lý lô hàng')
@ApiExtraModels(PaginationDto, BatchSearchDto)
@ApiBearerAuth()
@Controller('batches')
export class BatchController {
  constructor(private readonly batchService: BatchService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Tạo lô hàng mới',
    description: 'Tạo một lô hàng mới với thông tin sản phẩm và SKU' 
  })
  @ApiBody({ type: CreateBatchDto })
  @ApiResponse({
    status: 201,
    description: 'Lô hàng được tạo thành công',
    type: BatchEntity,
  })
  @ApiResponse({ status: 409, description: 'Mã lô hàng đã tồn tại' })
  create(@Body() createBatchDto: CreateBatchDto) {
    return this.batchService.create(createBatchDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Lấy danh sách lô hàng với phân trang và tìm kiếm',
    description: 'Trả về danh sách lô hàng với phân trang và bộ lọc tìm kiếm nâng cao' 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách lô hàng phân trang',
    type: BatchPanigationResponse,
  })
  async findAll(
    @Query(ValidationPipe) searchDto: BatchSearchDto,
  ): Promise<PaginatedResponse<BatchEntity>> {
    return await this.batchService.findAllWithPaginationAndSearch(searchDto);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Lấy thông tin lô hàng theo ID',
    description: 'Trả về thông tin chi tiết của lô hàng theo ID' 
  })
  @ApiResponse({ status: 404, description: 'Lô hàng không tồn tại' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.batchService.findOne(id);
  }

  @Get('code/:codeNo')
  @ApiOperation({ 
    summary: 'Lấy thông tin lô hàng theo mã',
    description: 'Trả về thông tin chi tiết của lô hàng theo mã lô hàng' 
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin lô hàng',
    type: BatchEntity,
  })
  @ApiResponse({ status: 404, description: 'Lô hàng không tồn tại' })
  findByCode(@Param('codeNo') codeNo: string) {
    return this.batchService.findByCode(codeNo);
  }

  @Get('product/:productId')
  @ApiOperation({ 
    summary: 'Lấy danh sách lô hàng theo sản phẩm',
    description: 'Trả về danh sách lô hàng của một sản phẩm cụ thể' 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách lô hàng của sản phẩm',
    type: BatchEntity,
  })
  async findByProductId(
    @Param('productId', ParseIntPipe) productId: number,
    @Query(ValidationPipe) paginationDto: PaginationDto,
    @Query(ValidationPipe) searchDto: BatchSearchDto,
  ) {
    return await this.batchService.getBatchesByProduct_id(productId);
  }

  @Get('sku/:skuId')
  @ApiOperation({ 
    summary: 'Lấy danh sách lô hàng theo SKU',
    description: 'Trả về danh sách lô hàng của một SKU sản phẩm cụ thể' 
  })
    async findBySkuId(
    @Param('skuId', ParseIntPipe) skuId: number,
    @Query(ValidationPipe) paginationDto: PaginationDto,
    @Query(ValidationPipe) searchDto: BatchSearchDto,
  ) {

    return await this.batchService.getBatchesBySkuId(skuId);
  }

  @Get('expiring')
  @ApiOperation({ 
    summary: 'Lấy danh sách lô hàng sắp hết hạn',
    description: 'Trả về danh sách lô hàng sắp hết hạn trong số ngày được chỉ định' 
  })

  @ApiResponse({
    status: 200,
    description: 'Danh sách lô hàng sắp hết hạn',
    type: BatchEntity,
  })
  
  @Patch(':id')
  @ApiOperation({ 
    summary: 'Cập nhật thông tin lô hàng',
    description: 'Cập nhật thông tin của lô hàng theo ID' 
  })
  @ApiBody({ type: UpdateBatchDto })
  @ApiResponse({
    status: 200,
    description: 'Lô hàng được cập nhật thành công',
    type: BatchEntity,
  })
  @ApiResponse({ status: 404, description: 'Lô hàng không tồn tại' })
  @ApiResponse({ status: 409, description: 'Mã lô hàng đã tồn tại' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBatchDto: UpdateBatchDto,
  ) {
    return this.batchService.update(id, updateBatchDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Xóa lô hàng',
    description: 'Xóa lô hàng theo ID' 
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.batchService.remove(id);
  }
}