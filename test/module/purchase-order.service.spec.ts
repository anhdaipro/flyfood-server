import { Test, TestingModule } from '@nestjs/testing';
import { PurchaseOrderRepository } from '@database/repositories/purchase_order.reposity';
import { PurchaseOrderItemRepository } from '@database/repositories/purchase_order_item.reposity';
import { SupplierRepository } from '@database/repositories/supplier.reposity';
import { DataSource } from 'typeorm';
import { PurchaseOrder, PurchaseOrderStatus, PaymentStatus } from '@database/entities/purchase_order.entity';
import { NotFoundException, HttpException } from '@nestjs/common';
import { PurchaseOrdersService } from '@modules/purchase_orders/purchase-orders.service';
import { PurchaseOrderItem } from '@database/entities/purchase_order_item.entity';
import { CreatePurchaseOrderDto } from '@modules/purchase_orders/dto/create-purchase-order.dto';

describe('PurchaseOrdersService', () => {
  let service: PurchaseOrdersService;
  let purchaseOrderItemRepository: Partial<PurchaseOrderItemRepository>;
  let supplierRepository: Partial<SupplierRepository>;
  let dataSource:DataSource;

  
    const mockPurchaseOrderItemRepository = {
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };
    const mockEntityManager = {
        getRepository: jest.fn()
    };
    const mockDataSource = {
        transaction: jest.fn((callback) => callback(mockEntityManager)),
        getMetadata: jest.fn(),
        getRepository: jest.fn(() => ({
            save: jest.fn(),
            create: jest.fn(),
        })),
        delete: jest.fn(),
        save: jest.fn(),
        findOneBy: jest.fn(),
        findOne: jest.fn(),
        find: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        createQueryRunner: jest.fn(),
        connect: jest.fn(),
        startTransaction: jest.fn(),
        release: jest.fn(),
        rollback: jest.fn(),
    };
    const mockPurchaseOrderRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      })),
      remove: jest.fn(),
    };
    const items = [{ id: 1 }]
  beforeEach(async () => {
    jest.clearAllMocks();
    purchaseOrderItemRepository = {
      find: jest.fn(),
      save: jest.fn(),
    };
    supplierRepository = {
      findOne: jest.fn(),
    };
    
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PurchaseOrdersService,
        { provide: PurchaseOrderRepository, useValue: mockPurchaseOrderRepository },
        { provide: PurchaseOrderItemRepository, useValue: mockPurchaseOrderItemRepository },
        { provide: SupplierRepository, useValue: supplierRepository },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();
    dataSource = module.get<DataSource>(DataSource);
    service = module.get<PurchaseOrdersService>(PurchaseOrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should throw HttpException if supplier not found', async () => {
      supplierRepository.findOne = jest.fn().mockResolvedValue(null);
      const dto: CreatePurchaseOrderDto = { supplier_id: 1, items: [] } as any;
      await expect(service.create(dto)).rejects.toThrow(HttpException);
    });

    it('should create purchase order successfully', async () => {
      supplierRepository.findOne = jest.fn().mockResolvedValue({ id: 1 });
      mockEntityManager.getRepository
      .mockReturnValueOnce(mockPurchaseOrderRepository)
      .mockReturnValueOnce(mockPurchaseOrderItemRepository);
      mockPurchaseOrderRepository.create.mockReturnValue({ id: 1 });
      mockPurchaseOrderRepository.save.mockResolvedValue({ id: 1 });
      mockPurchaseOrderItemRepository.create.mockReturnValue(items);
      mockPurchaseOrderItemRepository.save.mockResolvedValue(items);
      const dto: CreatePurchaseOrderDto = {
        supplier_id: 1,
        items: [{ price: 100, quantity: 2 }],
      } as any;

      const result = await service.create(dto);
      expect(result).toBeDefined();
      expect(mockPurchaseOrderRepository.save).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return empty array and total 0', async () => {
      const result = await service.findAll({ page: 1, limit: 10 } as any);
      expect(result).toEqual({ data: [], total: 0 });
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if not found', async () => {
      mockPurchaseOrderRepository.findOne = jest.fn().mockResolvedValue(null);
      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });

    it('should return purchase order if found', async () => {
      const mockPO = { id: 1 } as PurchaseOrder;
      mockPurchaseOrderRepository.findOne = jest.fn().mockResolvedValue(mockPO);
      const result = await service.findOne(1);
      expect(result).toEqual(mockPO);
    });
  });

  describe('update', () => {
    it('should update purchase order', async () => {
      const mockPO = { id: 1, supplier_id: 1 } as PurchaseOrder;
      service.findOne = jest.fn().mockResolvedValue(mockPO);
      const dto = { status: PurchaseOrderStatus.RECEIVED } as any;
      mockPurchaseOrderRepository.save = jest.fn().mockResolvedValue({ ...mockPO, ...dto });

      const result = await service.update(1, dto);
      expect(result.status).toEqual(PurchaseOrderStatus.RECEIVED);
    });
  });

  describe('remove', () => {
    it('should remove purchase order', async () => {
      const mockPO = { id: 1 } as PurchaseOrder;
      service.findOne = jest.fn().mockResolvedValue(mockPO);
      mockPurchaseOrderRepository.remove = jest.fn().mockResolvedValue(mockPO);

      await service.remove(1);
      expect(mockPurchaseOrderRepository.remove).toHaveBeenCalledWith(mockPO);
    });
  });

  describe('markAsReceived', () => {
    it('should mark purchase order as received', async () => {
      const mockPO = { id: 1, status: PurchaseOrderStatus.PENDING } as any;
      const items = [{ id: 1 }];
        const date_recieved = new Date().toISOString();
      service.findOne = jest.fn().mockResolvedValue(mockPO);
      mockPurchaseOrderItemRepository.find.mockResolvedValue(items);
      mockPurchaseOrderItemRepository.save.mockResolvedValue(items);
      mockPurchaseOrderRepository.save.mockResolvedValue(mockPO);
      const result = await service.markAsReceived(1, date_recieved);
      expect(result.status).toEqual(PurchaseOrderStatus.RECEIVED);
      expect(mockPurchaseOrderItemRepository.save).toHaveBeenCalled();
    });
  });
});
