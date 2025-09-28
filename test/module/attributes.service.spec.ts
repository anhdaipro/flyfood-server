import { Test, TestingModule } from '@nestjs/testing';

import { AttributeRepository } from '@database/repositories/attribute.reposity';
import { AttributeOptionRepository } from '@database/repositories/attribute_option.reposity';
import { ProductAttributeMapRepository } from '@database/repositories/product_attribute_map.reposity';
import { ProductSkuAttributeMapRepository } from '@database/repositories/product_sku_attribute_map.entity';
import { DataSource } from 'typeorm';
import { HttpException } from '@nestjs/common';
import { ATTRIBUTE_OPTION_STATUS, ATTRIBUTE_STATUS, ATTRIBUTE_TYPE } from '@common/constant/attribute';
import { AttributeEntity } from '@database/entities/attribute.entity';
import { AttributesService } from '@modules/attributes/attributes.service';
import { create } from 'domain';
import { AttributeOptionEntity } from '@database/entities/attribute_option.entity';
import { ProductAttributeMapEntity } from '@database/entities/product_attribute_map.entity';
import { ProductSkuAttributeMapEntity } from '@database/entities/product_sku_attribute_map.entity';

describe('AttributesService', () => {
  let service: AttributesService;
  let dataSource:DataSource;

  const mockAttributeRepo = {
      findOneBy: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(),
      getListAttributes: jest.fn(),
    };

    const mockAttributeOptionRepo = {
      find: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      countRecordByArrAttributeId: jest.fn(),
      findOneBy: jest.fn(),
    };

    const mockProductAttrRepo = {
      findOneBy: jest.fn(),
    };

    const mockProductSkuAttrRepo = {
      findOneBy: jest.fn(),
    };
     
    const mockDataSource = {
        transaction: jest.fn(),
        getMetadata: jest.fn(),
        getRepository: jest.fn(() => ({
            save: jest.fn(),
            create: jest.fn(),
        })),
        delete: jest.fn(),
        save: jest.fn().mockImplementation((entity) => entity),
        findOneBy: jest.fn(),
        findOne: jest.fn(),
        find: jest.fn(),
        create: jest.fn().mockImplementation((entity) => entity),
        update: jest.fn(),
        createQueryRunner: jest.fn(),
        connect: jest.fn(),
        startTransaction: jest.fn(),
        release: jest.fn(),
        rollback: jest.fn(),
    };
    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule({
        providers: [
            AttributesService,
            { provide: AttributeRepository, useValue: mockAttributeRepo },
            { provide: AttributeOptionRepository, useValue: mockAttributeOptionRepo },
            { provide: ProductAttributeMapRepository, useValue: mockProductAttrRepo },
            { provide: ProductSkuAttributeMapRepository, useValue: mockProductSkuAttrRepo },
            { provide: DataSource, useValue: mockDataSource },
        ],
        }).compile();

        service = module.get<AttributesService>(AttributesService);
        dataSource = module.get<DataSource>(DataSource);
    });

  // CREATE
  describe('createAttribute', () => {
    it('TEXT attribute with options should throw', async () => {
      const dto = { branch_id: 1, name: 'Test', type: ATTRIBUTE_TYPE.TEXT, attribute_options: [{ value: 'X', display_order: 1 }] };
      await expect(service.createAttribute({ user_id: 1 } as any, dto as any)).rejects.toThrow(HttpException);
    });

    it('SELECT attribute without options should throw', async () => {
      const dto = { branch_id: 1, name: 'Test', type: ATTRIBUTE_TYPE.SELECT, attribute_options: [] };
      await expect(service.createAttribute({ user_id: 1 } as any, dto as any)).rejects.toThrow(HttpException);
    });

    it('should create attribute successfully', async () => {
        const dto = { branch_id: 1, name: 'Size', type: ATTRIBUTE_TYPE.SELECT, attribute_options: [{ value: 'M', display_order: 1 }] };
        const mockEntityManager = {
            getRepository: jest.fn(),
            create: jest.fn().mockImplementation((Entity, dto) => {
                return dto;
            }),
            save: jest.fn().mockImplementation((Entity, entity) => {
                return Promise.resolve(entity);
            }),
            findOneBy: jest.fn(),
            find:jest.fn()
        };
        mockDataSource.transaction.mockImplementation(async (callback) => {
            return callback(mockEntityManager);
        });

        mockEntityManager.findOneBy.mockResolvedValue(null);

        mockEntityManager.create.mockImplementation((Entity, dto) => {
        if (Entity === AttributeEntity) {
            return { ...dto, id: 99 }; // mock create attribute
        }
        if (Entity === AttributeOptionEntity) {
            return dto.map((o) => ({ ...o, id: 100 })); // mock create options
        }
        });

        mockEntityManager.save.mockImplementation(async (Entity, entity) => {
        if (Entity === AttributeEntity) {
            return { ...entity, id: 99 }; // saved attribute
        }
        if (Entity === AttributeOptionEntity) {
            return entity.map((o) => ({ ...o, id: 100 })); // saved options
        }
        });
        const result = await service.createAttribute({ user_id: 1 } as any, dto as any);
        expect(result.id).toBe(99);
        expect(result.attribute_options.length).toBe(1);
    });
  });

  // GET LIST
  describe('getListAttribute', () => {
    it('should return attributes with total_option', async () => {
      mockAttributeRepo.getListAttributes.mockResolvedValue({
        data: [{ id: 1, name: 'Color' }],
        total_record: 1,
      });
      mockAttributeOptionRepo.countRecordByArrAttributeId.mockResolvedValue([{ attribute_id: 1, count: 2 }]);
      const result = await service.getListAttribute({} as any, { limit: 10 } as any);
      console.log('result',result)
      expect(result.list[0].total_option).toBe(2);
    });
  });

  // GET BY ID
  describe('getAttributeById', () => {
    it('should throw if not found', async () => {
      mockAttributeRepo.findOneBy.mockResolvedValue(null);
      await expect(service.getAttributeById({} as any, 1)).rejects.toThrow(HttpException);
    });

    it('should return attribute and options grouped', async () => {
      mockAttributeRepo.findOneBy.mockResolvedValue({ id: 1, name: 'Color' });
      mockAttributeOptionRepo.find.mockResolvedValue([
        { id: 1, attribute_id: 1, status: ATTRIBUTE_OPTION_STATUS.ACTIVE },
        { id: 2, attribute_id: 1, status: ATTRIBUTE_OPTION_STATUS.INACTIVE },
      ] as any);
      const result = await service.getAttributeById({} as any, 1);
      expect(result.attributeOptionActive).toHaveLength(1);
      expect(result.attributeOptionInactive).toHaveLength(1);
    });
  });

  // UPDATE
  describe('updateAttribute', () => {
    it('should throw if attribute not found', async () => {
      mockAttributeRepo.findOne.mockResolvedValue(null);
      await expect(service.updateAttribute({} as any, 1, { attribute_options: [], remove_attribute_options: [] } as any))
        .rejects.toThrow('Thuộc tính không tồn tại');
    });

    it('should update attribute successfully', async () => {
      const fakeAttr = { id: 1, branch_id: 1, status: ATTRIBUTE_STATUS.ACTIVE, name: 'Size', type: ATTRIBUTE_TYPE.SELECT };
      mockAttributeRepo.findOne.mockResolvedValue(fakeAttr as any);
      mockProductAttrRepo.findOneBy.mockResolvedValue(null);
      mockProductSkuAttrRepo.findOneBy.mockResolvedValue(null);
      mockAttributeOptionRepo.find.mockResolvedValue([{ id: 1, attribute_id: 1, status: ATTRIBUTE_OPTION_STATUS.ACTIVE }] as any);
      (mockDataSource.transaction as jest.Mock).mockImplementation(async (cb) =>
        cb({
          find: jest.fn().mockResolvedValue([]),
          findOne: jest.fn().mockResolvedValue(fakeAttr),
          save: jest.fn(),
          create: jest.fn().mockImplementation((_, d) => d),
          update: jest.fn(),
        }),
      );
      mockAttributeRepo.findOne.mockResolvedValue(fakeAttr as any);
      mockAttributeOptionRepo.find.mockResolvedValue([{ id: 1, attribute_id: 1, status: ATTRIBUTE_OPTION_STATUS.ACTIVE }] as any);

      const dto = {
        branch_id: 1,
        name: 'New Size',
        attribute_options: [{ id: 1, value: 'M', display_order: 1 }],
        remove_attribute_options: [],
      };
      const result = await service.updateAttribute({} as any, 1, dto as any);
      expect(result.attribute).toBeDefined();
      expect(result.attribute_options).toBeDefined();
    });
  });

  // DELETE
  describe('deleteAttribute', () => {
    it('should throw if attribute not found', async () => {
      (mockDataSource.transaction as jest.Mock).mockImplementation((cb) =>
        cb({ findOneBy: jest.fn().mockResolvedValue(null) }),
      );
      await expect(service.deleteAttribute({} as any, 1)).rejects.toThrow(HttpException);
    });

    it('should delete attribute and options', async () => {
        const attr = { id: 1, status: ATTRIBUTE_STATUS.INACTIVE };
        const mockEntityManager = {
            getRepository: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            findOneBy: jest.fn(),
            find:jest.fn()
        };
        mockDataSource.transaction.mockImplementation(async (callback) => {
            return callback(mockEntityManager);
        });
        // mockEntityManager.findOneBy
        // .mockResolvedValue(attr) // tìm attribute
        mockEntityManager.findOneBy.mockImplementation(async (Entity, condition) => {
        if (Entity === AttributeEntity) {
            return { id: 1, status: ATTRIBUTE_STATUS.INACTIVE };
        }
        if (Entity === ProductSkuAttributeMapEntity) {
            return null;
        }
        if (Entity === ProductAttributeMapEntity) {
            return null;
        }
            return null;
        });

        mockEntityManager.save
        .mockResolvedValueOnce({ ...attr, status: ATTRIBUTE_STATUS.DELETED }) // save attribute
        .mockResolvedValueOnce([{ id: 10, status: ATTRIBUTE_OPTION_STATUS.DELETED }]); // save options
        mockEntityManager.find.mockResolvedValue([{ id: 10, status: ATTRIBUTE_OPTION_STATUS.ACTIVE }]);
        const result = await service.deleteAttribute({} as any, 1);
        expect(result).toBe(true);
        expect(mockEntityManager.save).toHaveBeenCalledTimes(2);
        expect(mockEntityManager.find).toHaveBeenCalledWith(AttributeOptionEntity, expect.any(Object));
    });
  });

  // CHANGE STATUS ATTRIBUTE
  describe('changeStatusAttribute', () => {
    it('should toggle status', async () => {
      const attr = { id: 1, status: ATTRIBUTE_STATUS.ACTIVE };
      (mockDataSource.transaction as jest.Mock).mockImplementation((cb) =>
        cb({
          findOneBy: jest.fn().mockResolvedValue(attr),
          find: jest.fn().mockResolvedValue([]),
          save: jest.fn(),
        }),
      );
      const result = await service.changeStatusAttribute({} as any, 1);
      expect(result).toBeNull();
    });
  });

  // COUNT BY TAB
  describe('countByTab', () => {
    it('should count active/inactive', async () => {
      mockAttributeRepo.createQueryBuilder.mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { id: 1, status: ATTRIBUTE_STATUS.ACTIVE },
          { id: 2, status: ATTRIBUTE_STATUS.INACTIVE },
        ]),
      } as any);
      const result = await service.countByTab({} as any, { type: -1, key_search: '', branch_id: 1 });
      expect(result.total_active).toBe(1);
      expect(result.total_inactive).toBe(1);
    });
  });

  // CHANGE STATUS ATTRIBUTE OPTION
  describe('changeStatusAttributeOption', () => {
    it('should throw if option not found', async () => {
      mockAttributeOptionRepo.findOneBy.mockResolvedValue(null);
      await expect(service.changeStatusAttributeOption({} as any, 1, 1)).rejects.toThrow(HttpException);
    });

    it('should toggle option status', async () => {
      mockAttributeOptionRepo.findOneBy.mockResolvedValue({ id: 1, status: ATTRIBUTE_OPTION_STATUS.ACTIVE });
      mockAttributeRepo.findOneBy.mockResolvedValue({ id: 1, status: ATTRIBUTE_STATUS.ACTIVE });
      mockAttributeOptionRepo.save.mockResolvedValue(true as any);
      const result = await service.changeStatusAttributeOption({} as any, 1, 1);
      expect(result).toBeNull();
    });
  });

  // GET LIST ACTIVE
  describe('getListActive', () => {
    it('should return active attributes with options', async () => {
      mockAttributeRepo.createQueryBuilder.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([{ id: 1, name: 'Color' }]),
      } as any);
      mockAttributeOptionRepo.find.mockResolvedValue([{ id: 1, attribute_id: 1 }] as any);
      const result = await service.getListActive();
      expect(result[0].attribute_options.length).toBe(1);
    });
  });
});
