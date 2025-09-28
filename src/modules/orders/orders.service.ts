import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '@database/entities/order.entity';
import { InventoryService } from '@modules/inventory/inventory.service';  // Import từ inventory module
import { CreateOrderDto } from './dto/create.dto';
import { NotificationService } from '@modules/notifications/notification.service';
import * as moment from 'moment';
import { generateUniqueCodeNo } from '@common/utils/func_help';
import { OrderRepository } from '@database/repositories/order.reposity';
import { SearchOrderDto } from './dto/search.dto';
import { OrderResponseDto, PaginatedOrderResponse } from './response/order-pagination.response';
import { UpdateOrderDto } from './dto/update.dto';

// ... Import các service khác nếu cần

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrderRepository,
    private readonly notificationsService: NotificationService,
    private readonly inventoryService: InventoryService,  // Inject để kiểm tra kho
  ) {}

  async createOrder(body: CreateOrderDto): Promise<Order> {
    // Chuẩn hóa món, map vào dishes (logic giả)
    // Kiểm tra kho
    const orderData = {
      external_id: body.order_id,
      source: body.source,
      source_channel_id: body.source_channel_id,
      customer_name: body.customer.name,
      customer_phone: body.customer.phone,
      delivery_type: body.delivery.type,
      delivery_address: body.delivery.address,
      delivery_latitude: body.delivery.latitude,
      delivery_longitude: body.delivery.longitude,
      delivery_note: body.delivery.note,
      items: body.items.map(item => ({
        sku_id: item.sku_id,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal: body.summary.subtotal,
      discount: body.summary.discount,
      tax: body.summary.tax,
      delivery_fee: body.summary.delivery_fee,
      total_amount: body.summary.total,
      currency: body.summary.currency,
      payment_method: body.payment.method,
      payment_status: body.payment.status,
      notes: body.notes,
      meta: body.meta,
      status: body.status,
    };
    const dataItems= {
        source: orderData.source,
        items: orderData.items,
        warehouse_id:1
    }
    const isStockAvailable = await this.inventoryService.checkStockForOrder(dataItems);
    if (!isStockAvailable) {
      throw new BadRequestException('Stock insufficient, purchase order created');
    }
    const code_no = await generateUniqueCodeNo('O', this.ordersRepository);
    Object.assign(orderData, { code_no });
    const order = this.ordersRepository.create(orderData);
    return this.ordersRepository.save(order);
  }

  async updateStatus(id: number, status: number): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['items', 'items.dish'],
    });
    if (!order) throw new BadRequestException(`Order #${id} not found`);

    order.status = status;
    order.updated_at = moment().format();
    await this.ordersRepository.save(order);

    // Khi đơn hàng hoàn thành, cập nhật kho
    if (status === 3) {
      await this.inventoryService.updateStockForCompletedOrder(order);
    }

    // Gửi thông báo
    await this.notificationsService.createForAdmins(
      'ORDER',
      `Order #${order.id} updated to ${status}.`,
    );

    return order;
  }
  // Các method khác: findAll, findOne, updateStatus, etc.
  findAll(): Promise<Order[]> {
    return this.ordersRepository.find({ relations: ['items', 'customer'] });
  }
  async searchOrders(searchOrderDto: SearchOrderDto): Promise<PaginatedOrderResponse> {
    const { search, page, limit, status, brand_id } = searchOrderDto;
    const query = this.ordersRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.deliveries', 'deliveries')
      .leftJoinAndSelect('order.payments', 'payments');

    if (search) {
      query.where('order.code_no LIKE :search OR order.customer_name LIKE :search', { search: `%${search}%` });
    }

    if (status) {
      query.andWhere('order.status = :status', { status });
    }

    if (brand_id) {
      query.andWhere('order.brand_id = :brand_id', { brand_id });
    }

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      list: data,
      total_record: total,
      limit,
    };
  }

  async getOrderById(id: number): Promise<OrderResponseDto> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['items', 'deliveries', 'payments'],
    });

    if (!order) {
      throw new NotFoundException(`Không tìm thấy đơn hàng với ID ${id}`);
    }

    return order;
  }

  async updateOrder(id: number, updateOrderDto: UpdateOrderDto): Promise<OrderResponseDto> {
    const order = await this.getOrderById(id);
    Object.assign(order, updateOrderDto);
    return this.ordersRepository.save(order);
  }

  async deleteOrder(id: number): Promise<OrderResponseDto> {
    const order = await this.getOrderById(id);
    await this.ordersRepository.delete(id);
    return order;
  }
}