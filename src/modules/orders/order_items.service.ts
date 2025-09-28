// src/order-items/order-items.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderItemEntity } from '@database/entities/order_item.entity';
import { ProductionTrackingService } from '../production-tracking/production-tracking.service'; // Import for auto-init
import { OrderItemRepository } from '@database/repositories/order_item.reposity';
import { OrderRepository } from '@database/repositories/order.reposity';
import { OrderStatus } from '@common/decorators/order';
import { UpdateOrderItemDto } from './dto/update-order-item.dto';

@Injectable()
export class OrderItemsService {
  constructor(
    private readonly orderItemRepository: OrderItemRepository,
    private readonly orderRepository: OrderRepository,
    private readonly productionTrackingService: ProductionTrackingService,
  ) {}

  // CRUD Methods

  private mapStatusToEnum(status: number): string {
    const statusMap: Record<OrderStatus, string> = {
      [OrderStatus.NEW]: 'NEW',
      [OrderStatus.CONFIRM]: 'CONFIRM',
      [OrderStatus.PREPARED]: 'PREPARED',
      [OrderStatus.DELIVERING]: 'DELIVERING',
      [OrderStatus.COMPLETED]: 'COMPLETED',
      [OrderStatus.CANCELED]: 'CANCELED',
    };
    if (typeof status === 'number') {
      return statusMap[status];
    }
    return status;
  }

  private mapEnumToStatus(status: number): OrderStatus {
    const enumMap: { [key: string]: OrderStatus } = {
      NEW: OrderStatus.NEW,
      PREPARED: OrderStatus.PREPARED,
      DELIVERING: OrderStatus.DELIVERING,
      COMPLETED: OrderStatus.COMPLETED,
      CANCELED: OrderStatus.CANCELED,
    };
    return enumMap[status] || OrderStatus.NEW;
  }

  async findOne(id: number): Promise<OrderItemEntity> {
    const item = await this.orderItemRepository.findOne({
      where: { id },
      relations: ['order', 'product', 'product_sku'],
    });
    if (!item) throw new NotFoundException(`OrderItem with ID ${id} not found`);
    return item;
  }

  async update(id: number, updateDto: UpdateOrderItemDto): Promise<OrderItemEntity> {
    const item = await this.findOne(id);
    Object.assign(item, updateDto);
    item.subtotal = item.quantity * item.price;
    item.total_amount = item.subtotal - item.total_discount;
    return this.orderItemRepository.save(item);
  }

  async remove(id: number): Promise<void> {
    const item = await this.findOne(id);
    await this.orderItemRepository.remove(item);
  }

  // Additional Business Logics
  async getByOrder(orderId: number): Promise<OrderItemEntity[]> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException(`Order with ID ${orderId} not found`);
    return this.orderItemRepository.find({
      where: { order_id: orderId },
      relations: ['product', 'product_sku'],
    });
  }

  async recalculateTotals(id: number) {
    const item = await this.findOne(id);
    item.subtotal = item.quantity * item.price;
    item.total_amount = item.subtotal - item.total_discount;
    return this.orderItemRepository.save(item);
  }
  async updateStatus(id: number, status: OrderStatus){
    const item = await this.findOne(id);
    if (status === OrderStatus.PREPARED) {
      const completion = await this.productionTrackingService.checkDishCompletion(id);
      if (!completion.is_dish_complete) {
        throw new BadRequestException('Cannot set status to PREPARED: not all preparation stages are complete');
      }
    }
    const updatedItem = await this.orderItemRepository.save(item);
    return {
      ...updatedItem,
      status: this.mapEnumToStatus(updatedItem.status),
    };
  }
}