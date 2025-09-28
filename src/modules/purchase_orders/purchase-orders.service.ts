import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PurchaseOrderItem } from '@database/entities/purchase_order_item.entity';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { SupplierRepository } from '@database/repositories/supplier.reposity';
import { PaymentStatus, PurchaseOrder, PurchaseOrderStatus } from '@database/entities/purchase_order.entity';
import { PurchaseOrderRepository } from '@database/repositories/purchase_order.reposity';
import * as moment from 'moment';
import { PurchaseOrderItemRepository } from '@database/repositories/purchase_order_item.reposity';
import { FilterPurchaseOrderDto } from './dto/filter-purchase-order.dto';
import { generateUniqueCodeNo } from '@common/utils/func_help';


@Injectable()
export class PurchaseOrdersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly purchaseOrderRepository:PurchaseOrderRepository,
    private readonly purchaseOrderItemRepository: PurchaseOrderItemRepository,
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async create(createPurchaseOrderDto: CreatePurchaseOrderDto): Promise<PurchaseOrder|null> {
    const { supplier_id, status, payment_status, items } = createPurchaseOrderDto;
    const supplier = await this.supplierRepository.findOne({
      where: { id: supplier_id },
    })
    if(!supplier){
      throw new HttpException(`Supplier not found`, HttpStatus.BAD_REQUEST);
    }
    return await this.dataSource.transaction(async (manager) => {
      const purchaseOrderRepository = manager.getRepository(PurchaseOrder);
      const purchaseOrderItemRepository = manager.getRepository(PurchaseOrderItem);
      const code_no = await generateUniqueCodeNo('P', purchaseOrderRepository);
      const purchaseOrder = purchaseOrderRepository.create({
      supplier_id,
      status: status || PurchaseOrderStatus.PENDING,
      payment_status: payment_status || PaymentStatus.UNPAID,
      order_date: new Date().toISOString(),
      code_no
      });
      const total = items.reduce((sum, item) => sum + item.price*item.quantity, 0);
      purchaseOrder.total_amount = total;
      const savedPurchaseOrder = await purchaseOrderRepository.save(purchaseOrder);
      await this.purchaseOrderRepository.save(purchaseOrder);
      const orderItems = items.map(item => purchaseOrderItemRepository.create({
        ...item,
        total: item.quantity * item.price,
        order_date: moment().format(),
        purchase_order_id: purchaseOrder.id,
      }));
      // Update outstanding amount based on items' subtotals
      await purchaseOrderItemRepository.save(orderItems);
      return savedPurchaseOrder;
    })
    
  }

  async findAll(query: FilterPurchaseOrderDto): Promise<{ data: PurchaseOrder[]; total: number }> {
    const { supplier_id, page, limit, order_number } = query;
    const qb = this.purchaseOrderRepository.createQueryBuilder('po')
    .leftJoinAndSelect('suppliers', 'supplier', 'supplier.id = po.supplier_id');

    // Tìm kiếm
    if (order_number) {
      qb.andWhere('po.order_number ILIKE :order_number', { order_number: `%${order_number}%` });
    }
    if (supplier_id) {
      qb.andWhere('po.supplier_id = :supplier_id', { supplier_id: query.supplier_id });
    }
    // Pagination
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();

    return { data, total };
   
  }

  async findOne(id: number): Promise<PurchaseOrder> {
    const purchaseOrder = await this.purchaseOrderRepository.findOne({
      where: { id },
      relations: ['supplier', 'items'],
    });
    if (!purchaseOrder) {
      throw new NotFoundException(`PurchaseOrder with ID ${id} not found`);
    }
    return purchaseOrder;
  }

  async update(id: number, updatePurchaseOrderDto: UpdatePurchaseOrderDto): Promise<PurchaseOrder> {
    const purchaseOrder = await this.findOne(id);
    if(!purchaseOrder){
      throw new HttpException(`Đơn mua không tìm thất`, HttpStatus.BAD_REQUEST);
    }
    if (updatePurchaseOrderDto.supplier_id) {
      const supplier = await this.supplierRepository.findOne({
        where: { id: updatePurchaseOrderDto.supplier_id },
      });
      if (!supplier) {
        throw new NotFoundException(`Supplier not found`);
      }
      purchaseOrder.supplier = supplier;
      purchaseOrder.supplier_id = updatePurchaseOrderDto.supplier_id;
    }

    Object.assign(purchaseOrder, updatePurchaseOrderDto);
    return this.purchaseOrderRepository.save(purchaseOrder);
  }

  async remove(id: number): Promise<void> {
    const purchaseOrder = await this.findOne(id);
    if(!purchaseOrder){
      throw new HttpException(`Đơn mua không tìm thất`, HttpStatus.BAD_REQUEST);
    }
    await this.purchaseOrderRepository.remove(purchaseOrder);
  }

  async markAsReceived(id: number, received_date: string): Promise<PurchaseOrder> {
    const purchaseOrder = await this.findOne(id);
    if(!purchaseOrder){
      throw new HttpException(`Đơn mua không tìm thất`, HttpStatus.BAD_REQUEST);
    }

    purchaseOrder.status = PurchaseOrderStatus.RECEIVED;
    purchaseOrder.received_date = received_date || moment().format();
    const aPurchaseOrderItem = await this.purchaseOrderItemRepository.find({
      where: { purchase_order_id: id },
    });
    
    for (const item of aPurchaseOrderItem) {
      item.received_date = received_date || moment().format();
    }
    await this.purchaseOrderItemRepository.save(aPurchaseOrderItem);
    return this.purchaseOrderRepository.save(purchaseOrder);
  }
}