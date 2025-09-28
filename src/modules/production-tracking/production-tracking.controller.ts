import { Controller, Get, Post, Patch, Delete, Param, Body, ParseIntPipe, Query } from '@nestjs/common';
import { ProductionTrackingService } from './production-tracking.service';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { StartStageDto } from './dto/start-stage.dto';
import { CompleteStageDto } from './dto/complete-stage.dto';
import { ProductionProgressDto } from './dto/production-progress.dto';
import { ProductionTrackingResponseDto } from './dto/production-tracking-response.dto';
import { CreateProductionTrackingDto } from './dto/create-production-tracking.dto';
import { UpdateProductionTrackingDto } from './dto/update-production-tracking.dto';
import { ProductionTrackingEntity } from '@database/entities/production_tracking.entity';
import { PaginatedProductionTrackingResponseDto } from './dto/paginated-production-tracking-response.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Quản lí theo dõi sản xuất')
@ApiBearerAuth()
@Controller('production-tracking')
export class ProductionTrackingController {
  constructor(private readonly productionTrackingService: ProductionTrackingService) {}

  @Post()
  @ApiSwaggerGenerate(
    'Tạo bản ghi theo dõi sản xuất',
    'Tạo mới một bản ghi theo dõi sản xuất.',
    ProductionTrackingResponseDto,
  )
  create(@Body() dto: CreateProductionTrackingDto): Promise<ProductionTrackingResponseDto> {
    return this.productionTrackingService.create(dto);
  }

  @Get()
  @ApiSwaggerGenerate(
    'Lấy danh sách bản ghi theo dõi sản xuất',
    'Lấy danh sách bản ghi theo dõi sản xuất với phân trang và tìm kiếm theo tên SKU.',
    PaginatedProductionTrackingResponseDto,
  )
  findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search: string = '',
  ): Promise<PaginatedProductionTrackingResponseDto> {
    return this.productionTrackingService.findAll(+page, +limit, search);
  }

  @Get(':id')
  @ApiSwaggerGenerate(
    'Lấy chi tiết bản ghi theo dõi sản xuất',
    'Lấy thông tin bản ghi theo dõi sản xuất theo ID.',
    ProductionTrackingResponseDto,
  )
  findOne(@Param('id') id: string): Promise<ProductionTrackingResponseDto> {
    return this.productionTrackingService.findOne(+id);
  }

  @Patch(':id/start')
  @ApiSwaggerGenerate(
    'Bắt đầu bước chế biến',
    'Bắt đầu một bước chế biến.',
    ProductionTrackingResponseDto,
  )
  startStage(@Param('id') id: string, @Body() dto: StartStageDto): Promise<ProductionTrackingResponseDto> {
    return this.productionTrackingService.startStage(+id, dto);
  }

  @Patch(':id/complete')
  @ApiSwaggerGenerate(
    'Hoàn thành bước chế biến',
    'Hoàn thành một bước chế biến.',
    ProductionTrackingResponseDto,
  )
  completeStage(@Param('id') id: string, @Body() dto: CompleteStageDto): Promise<ProductionTrackingResponseDto> {
    return this.productionTrackingService.completeStage(+id, dto);
  }

  @Patch(':id')
  @ApiSwaggerGenerate(
    'Cập nhật bản ghi theo dõi sản xuất',
    'Cập nhật thông tin bản ghi theo dõi sản xuất theo ID.',
    ProductionTrackingResponseDto,
  )
  update(@Param('id') id: string, @Body() dto: UpdateProductionTrackingDto): Promise<ProductionTrackingResponseDto> {
    return this.productionTrackingService.update(+id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate(
    'Xóa bản ghi theo dõi sản xuất',
    'Xóa bản ghi theo dõi sản xuất theo ID.',
  )
  remove(@Param('id') id: string): Promise<void> {
    return this.productionTrackingService.remove(+id);
  }

}