import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';

import { ProductRepository } from '@database/repositories/product.reposity';
import { ExternalProductMappingRepository } from '@database/repositories/external_product_mapping.reposity';
import { InventoryRepository } from '@database/repositories/inventory.reposity';
import { ProductSkuRecipeRepository } from '@database/repositories/product_sku_recipe.reposity';
import { MaterialsConversionRepository } from '@database/repositories/materials_conversion.reposity';
import { UnitRepository } from '@database/repositories/unit.reposity';
import { NotificationService } from '@modules/notifications/notification.service';
import { PRODUCT_TYPE } from '@common/constant/product.enum';
import { Order } from '@database/entities/order.entity';
import { InventoryService } from '@modules/inventory/inventory.service';
import { groupBy } from 'rxjs';

// Mock data


describe('InventoryService', () => {
  let service: InventoryService;

  // mock dependencies
  const mockProductRepository = {
    getUnitBase: jest.fn(),
  };
  const mockNotificationService = {
    createForAdmins: jest.fn(),
  };
  const mockExternalProductMappingRepository = {
    findArrIdSkuInternal: jest.fn(),
    findByExternalId: jest.fn(),
  };
  const mockInventoryRepository = {
    createQueryBuilder: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      groupBy: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue([]),
    })),
  };
  const mockProductSkuRecipeRepository = {
    getRecipesByProductSkuIds: jest.fn(),
  };
  const mockMaterialsConversionRepository = {
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    })),
  };
  const mockUnitRepository = {
    getUnitBase: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryService,
        { provide: ProductRepository, useValue: mockProductRepository },
        { provide: NotificationService, useValue: mockNotificationService },
        { provide: ExternalProductMappingRepository, useValue: mockExternalProductMappingRepository },
        { provide: InventoryRepository, useValue: mockInventoryRepository },
        { provide: ProductSkuRecipeRepository, useValue: mockProductSkuRecipeRepository },
        { provide: MaterialsConversionRepository, useValue: mockMaterialsConversionRepository },
        { provide: UnitRepository, useValue: mockUnitRepository },
      ],
    }).compile();

    service = module.get<InventoryService>(InventoryService);
    

    jest.clearAllMocks();
  });

  describe('getSkuId', () => {
    it('should return sku id if mapping found', async () => {
      mockExternalProductMappingRepository.findByExternalId.mockResolvedValue({ product_sku_id: 123 });
      const result = await service.getSkuId('ext123', 'shopify');
      expect(result).toBe(123);
    });

    it('should throw BadRequestException if no mapping found', async () => {
      mockExternalProductMappingRepository.findByExternalId.mockResolvedValue(null);
      await expect(service.getSkuId('ext123', 'shopify')).rejects.toThrow(BadRequestException);
    });
  });

  describe('getInventorySkuFinished', () => {
    it('should return empty array if aSkuId empty', async () => {
      const result = await service.getInventorySkuFinished(1, []);
      expect(result).toEqual([]);
    });

    it('should call queryBuilder if aSkuId not empty', async () => {
      await service.getInventorySkuFinished(1, [10, 20]);
      expect(mockInventoryRepository.createQueryBuilder).toHaveBeenCalledWith('inv');
    });
  });

  describe('checkStockForOrder', () => {
    it('should return true if all items are in stock', async () => {
      const mockData = {
        items: [{ sku_id: 'ext123', quantity: 5 }],
        source: 'shopify',
        warehouse_id: 1,
      };
      mockProductSkuRecipeRepository.getRecipesByProductSkuIds.mockResolvedValue([]);

      mockExternalProductMappingRepository.findArrIdSkuInternal.mockResolvedValue([
        { external_product_id: 'ext123', product_sku_id: 111, product_id: 222 },
      ]);

      mockInventoryRepository.createQueryBuilder().getRawMany.mockResolvedValue([
        { product_sku_id: 111, quantity: 10, unit_id: 1 },
      ]);

      mockProductRepository.getUnitBase.mockResolvedValue([{ id: 222, base_unit_id: 1 }]);

      const result = await service.checkStockForOrder(mockData as any);
      expect(result).toBe(true);
    });

    it('should throw error if no mapping found', async () => {
      const mockData = { items: [{ sku_id: 'notfound', quantity: 2 }], source: 'shopify', warehouse_id: 1 };
      mockExternalProductMappingRepository.findArrIdSkuInternal.mockResolvedValue([]);
      await expect(service.checkStockForOrder(mockData as any)).rejects.toThrow(BadRequestException);
    });
  });
});