
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { OrderItemRepository } from '@database/repositories/order_item.reposity';
import { ProcessingStageRepository } from '@database/repositories/processing_stage.reposity';
import { ProductionTrackingRepository } from '@database/repositories/production_tracking.reposity';
import { StartStageDto } from './dto/start-stage.dto';
import { ProductionTrackingEntity } from '@database/entities/production_tracking.entity';
import { CompleteStageDto } from './dto/complete-stage.dto';
import { ProductionProgressDto } from './dto/production-progress.dto';
import { CreateProductionTrackingDto } from './dto/create-production-tracking.dto';
import { UpdateProductionTrackingDto } from './dto/update-production-tracking.dto';
import { In, Like } from 'typeorm';
import { ProcessingStageEntity } from '@database/entities/processing_stages.entity';
import { ProductionTrackingResponseDto } from './dto/production-tracking-response.dto';
import { PaginatedProductionTrackingResponseDto } from './dto/paginated-production-tracking-response.dto';
import { TeamTransfersService } from '@modules/team-transfers/team-transfers.service';
import { ProductSkuRepository } from '@database/repositories/product_sku.reposity';
import { DishCompletionDto } from './dto/dish-completion.dto';
import { ProductRepository } from '@database/repositories/product.reposity';
@Injectable()
export class ProductionTrackingService {
  constructor(
    private readonly productionTrackingRepository: ProductionTrackingRepository,
    private readonly orderItemRepository: OrderItemRepository,
    private readonly processingStageRepository: ProcessingStageRepository,
    private readonly teamTransfersService: TeamTransfersService,
    private readonly productRepository: ProductRepository
  ) {}

  async create(dto: CreateProductionTrackingDto): Promise<ProductionTrackingResponseDto> {
    const tracking = this.productionTrackingRepository.create(dto);
    const saved = await this.productionTrackingRepository.save(tracking);
    return this.mapToResponseDto(saved);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search: string = '',
  ): Promise<PaginatedProductionTrackingResponseDto> {
    const skip = (page - 1) * limit;

    const [result, total] = await this.productionTrackingRepository.findAndCount({
      relations: ['order_item', 'order_item.product_sku', 'processing_stage'],
      skip,
      take: limit,
      order: { id: 'DESC' },
    });

    return {
      list: result.map(this.mapToResponseDto),
      total_record: total,
      limit,
    };
  }

  async findOne(id: number): Promise<ProductionTrackingResponseDto> {
    const tracking = await this.productionTrackingRepository.findOne({
      where: { id },
      relations: ['order_item', 'processing_stage'],
    });
    if (!tracking) throw new NotFoundException(`Bản ghi theo dõi với ID ${id} không tìm thấy`);
    return this.mapToResponseDto(tracking);
  }

  async startStage(id: number, dto: StartStageDto): Promise<ProductionTrackingResponseDto> {
    const tracking = await this.productionTrackingRepository.findOne({
      where: { id },
      relations: ['order_item', 'processing_stage'],
    });
    if (!tracking) throw new NotFoundException(`Bản ghi theo dõi với ID ${id} không tìm thấy`);
    if (tracking.status !== 0) throw new BadRequestException('Bước đã bắt đầu hoặc hoàn thành');

    const orderItem = await this.orderItemRepository.findOne({ where: { id: tracking.order_item_id } });
    if (!orderItem) throw new NotFoundException(`Mục đơn hàng với ID ${tracking.order_item_id} không tìm thấy`);

    const stage = await this.processingStageRepository.findOne({ where: { id: tracking.processing_stage_id } });
    if (!stage) throw new NotFoundException(`Bước chế biến với ID ${tracking.processing_stage_id} không tìm thấy`);

    // Kiểm tra bước trước
    const prevStage = await this.processingStageRepository.findOne({
      where: { product_sku_id: stage.product_sku_id, stage_order: stage.stage_order - 1 },
    });
    if (prevStage) {
      const prevTracking = await this.productionTrackingRepository.findOne({
        where: { order_item_id: tracking.order_item_id, processing_stage_id: prevStage.id },
      });
      if (prevTracking && prevTracking.status !== 2) {
        throw new BadRequestException('Bước trước chưa hoàn thành');
      }
      // Kiểm tra số lượng nhận từ tổ trước
      if (prevStage.team_id !== stage.team_id) {
        const transfers = await this.teamTransfersService.findByOrderItemAndTeams(
          tracking.order_item_id,
          prevStage.team_id,
          stage.team_id,
        );
        const totalReceived = transfers.reduce((sum, t) => sum + t.quantity_transferred, 0);
        if (totalReceived < orderItem.quantity) {
          throw new BadRequestException(`Nhận số lượng không đủ (${totalReceived}/${orderItem.quantity}) từ tổ trước`);
        }
      }
    }

    tracking.status = 1;
    tracking.started_at = dto.started_at;
    const updated = await this.productionTrackingRepository.save(tracking);
    return this.mapToResponseDto(updated);
  }

  async checkDishCompletion(orderItemId: number): Promise<DishCompletionDto> {
    const orderItem = await this.orderItemRepository.findOne({
      where: { id: orderItemId },
      relations: ['product_sku'],
    });
    if (!orderItem) {
      throw new NotFoundException(`OrderItem with ID ${orderItemId} not found`);
    }

    const product = await this.productRepository.findOne({
      where: { id: orderItem.product_id },
    });
    if (!product) {
      throw new NotFoundException(`Product SKU with ID ${orderItem.product_sku_id} not found`);
    }
    const dishName = product.name || 'Unknown Dish';

    const trackings = await this.productionTrackingRepository.find({
      where: { order_item_id: orderItemId },
      relations: ['processing_stage'],
    });

    if (trackings.length === 0) {
      throw new NotFoundException(`No preparation stages found for OrderItem ID ${orderItemId}`);
    }

    const completedStages = trackings.filter((t) => t.status === 2).length;
    const totalStages = trackings.length;
    const isDishComplete = completedStages === totalStages;

    let completedAt: Date | null = null;
    if (isDishComplete) {
      const finishedDates = trackings
        .filter((t) => t.finished_at)
        .map((t) => t.finished_at);
    }

    return {
      is_dish_complete: isDishComplete,
      completed_at: completedAt,
      dish_name: dishName,
      completed_stages: completedStages,
      total_stages: totalStages,
    };
  }

  async completeStage(id: number, dto: CompleteStageDto): Promise<ProductionTrackingResponseDto> {
    const tracking = await this.productionTrackingRepository.findOne({where: { id }});
    if(!tracking) throw new NotFoundException(`Bản ghi theo dõi với ID ${id} không tìm thấy`);
    if (tracking.status !== 1) throw new BadRequestException('Bước chưa bắt đầu hoặc đã hoàn thành');

    const orderItem = await this.orderItemRepository.findOne({ where: { id: tracking.order_item_id } });
    if (!orderItem) throw new NotFoundException(`Mục đơn hàng với ID ${tracking.order_item_id} không tìm thấy`);

    if (dto.quantity_completed > orderItem.quantity) {
      throw new BadRequestException(`Số lượng hoàn thành (${dto.quantity_completed}) không được vượt quá số lượng đặt (${orderItem.quantity})`);
    }

    tracking.status = dto.quantity_completed >= orderItem.quantity ? 2 : 1;
    tracking.quantity_completed = dto.quantity_completed;
    tracking.finished_at = dto.quantity_completed >= orderItem.quantity ? (dto.finished_at) : undefined;
    const updated = await this.productionTrackingRepository.save(tracking);
    return this.mapToResponseDto(updated);
  }

  async update(id: number, dto: UpdateProductionTrackingDto): Promise<ProductionTrackingResponseDto> {
    const tracking = await this.productionTrackingRepository.findOne({where: { id }});
    if(!tracking) throw new NotFoundException(`Bản ghi theo dõi với ID ${id} không tìm thấy`);
    const updated = await this.productionTrackingRepository.save({ ...tracking, ...dto });
    return this.mapToResponseDto(updated);
  }

  async remove(id: number): Promise<void> {
    const result = await this.productionTrackingRepository.delete(id);
    if (result.affected === 0) throw new NotFoundException(`Bản ghi theo dõi với ID ${id} không tìm thấy`);
  }

  private mapToResponseDto(tracking: ProductionTrackingEntity): ProductionTrackingResponseDto {
    return {
      id: tracking.id,
      order_item_id: tracking.order_item_id,
      processing_stage_id: tracking.processing_stage_id,
      status: tracking.status,
      quantity_completed: tracking.quantity_completed,
      started_at: tracking.started_at,
      finished_at: tracking.finished_at,
      created_at: tracking.created_at,
      updated_at: tracking.updated_at,
    };
  }
}