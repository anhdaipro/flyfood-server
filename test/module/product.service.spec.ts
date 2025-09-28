import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { createQueryBuilder, DataSource, EntityManager, QueryBuilder } from 'typeorm';
import { TokenData } from '../../src/common/guards/auth.guard';
import { CATEGORY_STATUS } from '../../src/database/entities/category.entity';
import { PRODUCT_STATUS } from '../../src/database/entities/product.entity';
import { AttributeOptionRepository } from '../../src/database/repositories/attribute-option.repository';
import { AttributeRepository } from '../../src/database/repositories/attribute.repository';
import { CategoryRepository } from '../../src/database/repositories/category.repository';
import { ProductAttributeMapRepository } from '../../src/database/repositories/product-attribute.repository';
import { ProductSkuAttributeMapRepository } from '../../src/database/repositories/product-sku-attribute.repository';
import { ProductSkuRepository } from '../../src/database/repositories/product-sku.repository';
import { ProductRepository } from '../../src/database/repositories/product.repository';
import { ProductSkusService } from '../../src/v1/product-skus/product-skus.service';
import { ProductService } from '../../src/v1/product/product.service';
import { ORDER_SERVICE_NAME } from '../../src/grpc/client/protos/ttl-order';
import { INVENTORY_SERVICE_NAME } from '../../src/grpc/client/protos/ttl-inventory';
import { PRODUCT_MAP_SERVICE_NAME } from '../../src/grpc/client/protos/ttl-product-map';
import { ClientGrpc } from '@nestjs/microservices';
import { ProductComboMapRepository } from '../../src/database/repositories/product-combo-map.repository';
import { AppRepository } from '../../src/database/repositories/product-apps.repository';
import { AppObjectMapRepository } from '../../src/database/repositories/app-object-map.repository';
import { callGrpcClient } from '../../src/utils/grpc.util';
import { find, of } from 'rxjs';
import { query } from 'express';
import { Mock } from 'node:test';
import { create } from 'domain';
describe('ProductService', () => {
    let service: ProductService;
    let dataSource: Partial<DataSource>;
    let callGrpcClientMock: jest.Mock;
    // ===== Mock gRPC clients =====
    const mockTtlOrderService = { 
        getListProductBestSeller: jest.fn() 
    };
    const mockTtlInventoryService = { 
        getDetailProductMap: jest.fn(),
        updateProductType: jest.fn()
    };
    const mockTtlProductMapService = { 
        createOrUpdateProductMap: jest.fn(),
        getListProductMapByProductIds: jest.fn()
    };
    const mockAttributeOptionRepository ={
        findOne: jest.fn(),
        find: jest.fn()
    }

    const mockOrderServiceClient = { getService: jest.fn().mockReturnValue(mockTtlOrderService) }
    const mockInventoryServiceClient = { getService: jest.fn().mockReturnValue(mockTtlInventoryService) }
    const mockProductMapServiceClient = { getService: jest.fn().mockReturnValue(mockTtlProductMapService) }
    const mockCategoryRepository = {
        findOne: jest.fn(),
        createQueryBuilder: jest.fn().mockReturnValue({
            leftJoinAndMapMany: jest.fn().mockReturnThis(),
            leftJoinAndMapOne: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            addOrderBy: jest.fn().mockReturnThis(),
            getMany: jest.fn(),
        }),
    };

    const mockRepository = () => ({
        create: jest.fn((dto) => dto),
        save: jest.fn((entity) => Promise.resolve({ ...entity, id: 1 })),
        findOne: jest.fn(),
        find: jest.fn(),
        createQueryBuilder: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ max: 10 }),
        }),
    });
    const mockQueryBuilder = {
        leftJoinAndMapOne: jest.fn().mockReturnThis(),
        leftJoinAndMapMany: jest.fn().mockReturnThis(), // Ensure it can be chained
        where: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        getOne: jest.fn(),
        getMany: jest.fn(),
        getRawOne: jest.fn().mockReturnValue({ max: 5 }), // giá trị cuối cùng
    };
    const mockProductComboReposity = {
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        find: jest.fn(),
        createQueryBuilder: jest.fn()
    }
    const mockCategory: any = {
        id: 1,
        name: 'Test Category',
        code: 'CAT',
        status: CATEGORY_STATUS.ACTIVE,
        company_id: 1,
        path: '1',
    };
    
    const mockDataSource = {
        transaction: jest.fn((callback) => callback(mockDataSource)),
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

    const mockEntityManager = {
        getRepository: jest.fn().mockReturnValue({
            create: jest.fn().mockReturnValue({ id: 1 }),
            save: jest.fn().mockResolvedValue({ id: 1 }),
        }),
    };
    
    const mockProductRepository = {
        findOneByCondition: jest.fn(),
        findByProductId: jest.fn(),
        exists: jest.fn(),
        createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
        save: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        saveProduct: jest.fn(),
        findOne: jest.fn(),
    };
    const mockTokenData = {
        company_id: 1,
        user_id: 1,
    } as TokenData;
    const mockProductSkuRepository = {
        findByProductId: jest.fn(),
        findByProductIdAndStatus: jest.fn(),
        saveProductSku: jest.fn(),
        findOne: jest.fn(),
        save: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
    };
    const mockProduct: any = {
        id: 1,
        name: 'Test Product',
        code: 'TEST001',
        status: PRODUCT_STATUS.ACTIVE,
        company_id: 1,
    };

    const mockProductSku: any = [
        {
            id: 1,
            price: 100,
            images: [],
            attributes: [],
            product_sku_attribute_maps: [
                {
                    product_sku_id: 1,
                    product_id: 1,
                },
            ],
        },
    ];

    const mockProductAttributeMapRepository = {
        save: jest.fn(),
        create: jest.fn(),
        countBy: jest.fn(),
        find: jest.fn(),
        update: jest.fn(),
        findOne: jest.fn(),
        createQueryBuilder: jest.fn(),
    };
    const mockProductSkuAttributeMapRepository = {
        save: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
    };

    const mockService = () => ({
        // mock method nếu ProductSkusService có dùng
    });
    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ProductService,
                // Provide gRPC clients
                { provide: ORDER_SERVICE_NAME, useValue: mockOrderServiceClient },
                { provide: INVENTORY_SERVICE_NAME, useValue: mockInventoryServiceClient },
                { provide: PRODUCT_MAP_SERVICE_NAME, useValue: mockProductMapServiceClient },
                { provide: DataSource, useValue: { transaction: jest.fn((cb) => cb({ getRepository: mockRepository })) } },
                { provide: ProductRepository, useValue: mockProductRepository },
                { provide: CategoryRepository, useValue: mockCategoryRepository },
                { provide: ProductSkuRepository, useValue: mockProductSkuRepository },
                { provide: AttributeRepository, useValue: mockRepository() },
                { provide: ProductAttributeMapRepository, useValue: mockProductAttributeMapRepository },
                { provide: ProductSkuAttributeMapRepository, useValue: mockRepository() },
                { provide: AttributeOptionRepository, useValue: mockRepository() },
                { provide: ProductSkusService, useValue: mockService() },
                { provide: ProductComboMapRepository, useValue: mockProductComboReposity },
                { provide: AppObjectMapRepository, useValue: mockRepository() },
                { provide: AppRepository, useValue: mockRepository() },
            ],
        }).compile();

        service = module.get<ProductService>(ProductService);
        dataSource = module.get<DataSource>(DataSource);
        jest.spyOn(require('../../src/utils/grpc.util'), 'callGrpcClient')
            .mockImplementation(() => Promise.resolve({ success: true }));
        
        // mockAttributeRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
        // mock các grpc client
        // (service as any).ttlOrderService = mockTtlOrderService;
        // (service as any).ttlInventoryService = mockTtlInventoryService;
        // (service as any).ttlProductMapService = mockTtlProductMapService;
        service.onModuleInit();
    });
    describe('createProduct', () => {
        it('should create a product successfully', async () => {
                const mockCreateProductDto: any = {
                category_id: 1,
                name: 'Test Product',
                code: 'TEST001',
                sku_code: 'SKU001',
                price: 100000,
                images: ['img1.jpg'],
                images_mobile: [],
                attributes: [],
                skus: [{ price: 100000 }],
                product_combo: [],
                is_mini_app: false,
                app_ids: [],
                product_map: { product_type: 1, reference_product_id: '1', course_id: '1', course_setup: 'setup1' },
                weight: 1,
                dimension_length: 10,
                dimension_width: 5,
                dimension_height: 2,
            };
           
            // Arrange
            mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
            mockProductRepository.findOne.mockResolvedValue(null);

            jest.spyOn(dataSource, 'transaction').mockImplementation(async (cb: any) => cb(mockEntityManager));

            mockEntityManager.getRepository
                .mockReturnValueOnce(mockProductRepository) // ProductEntity
                .mockReturnValueOnce(mockProductSkuRepository) // ProductSkuEntity
                .mockReturnValueOnce(mockProductAttributeMapRepository); // ProductAttributeMapEntity

            mockProductRepository.create.mockReturnValue(mockProduct);
            mockProductRepository.save.mockResolvedValue(mockProduct);

            service.validateProductAndAttributeAndSku = jest.fn().mockResolvedValue({
                findCategory: mockCategory,
                listNewProductAttributeCreate: [{ id: 1 }],
                lisNewProductSkuCreate: [{ id: 1 }],
            });

            // Act
            const result = await service.createProduct(mockCreateProductDto, mockTokenData);

            expect(service.validateProductAndAttributeAndSku).toHaveBeenCalledWith(
                mockCreateProductDto.category_id,
                mockCreateProductDto.attributes,
                mockCreateProductDto.skus,
                mockTokenData.company_id,
                mockCreateProductDto.code,
                null,
            );

            // Assert
            expect(result).toEqual(mockProduct);
        });

        it('should create a product successfully has sku', async () => {
            
            const mockCreateProductDtoSku: any = {
                category_id: 1,
                name: 'Test Product',
                code: 'TEST001',
                sku_code: 'SKU001',
                price: 100000,
                images: ['img1.jpg'],
                images_mobile: [],
                product_combo: [],
                is_mini_app: false,
                app_ids: [],
                product_map: { product_type: 1, reference_product_id: '1', course_id: '1', course_setup: 'setup1' },
                weight: 1,
                dimension_length: 10,
                dimension_width: 5,
                dimension_height: 2,
                attributes: [{ attribute_id: 1, attribute_option_ids:[1,2,4] }],
                skus: [{attribute_id:1, price:20000}],
                description: 'Test description',
            };
            // Arrange
            mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
            mockProductRepository.findOne.mockResolvedValue(mockProduct).mockResolvedValue(null);

            service.validateProductAndAttributeAndSku = jest.fn().mockResolvedValue({
                findCategory: mockCategory,
                listNewProductAttributeCreate: [{ id: 1 }],
                lisNewProductSkuCreate: [{ id: 1 }],
            });

            jest.spyOn(dataSource, 'transaction').mockImplementation(async (cb: any) => cb(mockEntityManager));

            mockEntityManager.getRepository
                .mockReturnValueOnce(mockProductRepository) // ProductEntity
                .mockReturnValueOnce(mockProductSkuRepository) // ProductSkuEntity
                .mockReturnValueOnce(mockProductAttributeMapRepository) // ProductAttributeMapEntity
                .mockReturnValueOnce(mockProductSkuAttributeMapRepository); // ProductSkuAttributeMapRepository

            mockProductRepository.create.mockReturnValue(mockProduct);
            mockProductRepository.save.mockResolvedValue(mockProduct);
            mockProductSkuRepository.create.mockReturnValue(mockProductSku);
            mockProductSkuRepository.save.mockResolvedValue(mockProductSku);
            mockProductSkuAttributeMapRepository.save.mockResolvedValue(null);

            // Act
            const result = await service.createProduct(
                {
                    ...mockCreateProductDtoSku,
                    skus: [
                        {
                            price: 100,
                            images: [],
                            attributes: [],
                            discount_amount: 0,
                            sku_code: '',
                        },
                    ],
                },
                mockTokenData,
            );

            expect(service.validateProductAndAttributeAndSku).toHaveBeenCalledWith(
                mockCreateProductDtoSku.category_id,
                mockCreateProductDtoSku.attributes,
                (mockCreateProductDtoSku.skus = [
                    {
                        price: 100,
                        images: [],
                        attributes: [],
                        discount_amount: 0,
                        sku_code: '',
                    },
                ]),
                mockTokenData.company_id,
                mockCreateProductDtoSku.code,
                null,
            );

            // Assert
            expect(result).toEqual(mockProduct);
        });

       

       
    });

    describe('UpdateProductGRPC', () => {
        const category = {
            id: 1,
            code:'ANh'
        }
        const testValidGRPC = {
            findCategory: category,
            listNewProductAttributeCreate: [],
            lisNewProductSkuCreate: [],
        };
        const mockEntityUpdateGRPC = {
            getRepository: jest.fn().mockReturnValue({
            create: jest.fn().mockReturnValue({ id: 1 }),
            save: jest.fn().mockResolvedValue({ id: 1 }),
        }),
        }
        it('should throw if some remove_attributes do not exist in product', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
            mockProductSkuRepository.findOne.mockResolvedValue(null); // không có default
            mockProductSkuRepository.count.mockResolvedValue(1);

            mockProductAttributeMapRepository.createQueryBuilder.mockReturnValue({
            where: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            getRawOne: jest.fn().mockResolvedValue({ attribute_option_id: 1 }),
            });

            const body = {
            category_ids: [1],
            attributes: [],
            skus: [{ id: 1, attributes: [], price: 100 }],
            remove_attributes: [10, 20], // 20 không tồn tại
            } as any;

            await expect(service.updateProductGrpc(1, body, { company_id: 1 } as any))
            .rejects.toThrow(new HttpException('Số lượng thuộc tính không đúng', HttpStatus.BAD_REQUEST));
        });
        it('should throw if remove_attributes contains an attribute that is also in update attributes', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
            mockProductSkuRepository.findOne.mockResolvedValue(null); // không có default
            mockProductSkuRepository.count.mockResolvedValue(1);
            mockProductAttributeMapRepository.createQueryBuilder.mockReturnValue({
            where: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            getRawOne: jest.fn().mockResolvedValue({ attribute_option_id: 2 }),
            });
            // giả lập chỉ tìm được 1 thuộc tính trong DB, nhưng remove yêu cầu 2
            mockProductAttributeMapRepository.find.mockResolvedValue([
            { attribute_id: 1 },{ attribute_id: 10 },{ attribute_id: 11 }]);
            const body = {
            category_ids: [1],
            attributes: [{ attribute_id: 10, attribute_option_ids: [1] }], // attribute update có id 10
            skus: [{ id: 1, attributes: [], price: 100 }],
            remove_attributes: [10], // remove trùng với attribute update
            } as any;

            await expect(service.updateProductGrpc(1, body, { company_id: 1 } as any))
            .rejects.toThrow(
                new HttpException(
                'Có thuộc tính không tồn tại',
                HttpStatus.BAD_REQUEST,
                ),
            );
        });
        it('Giá trị trong mảng xóa của thuộc tính không thể chứa mảng update', async () => {
                mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
                mockProductSkuRepository.findOne.mockResolvedValue(null); // không có default
                mockProductSkuRepository.count.mockResolvedValue(1);
                mockProductAttributeMapRepository.createQueryBuilder.mockReturnValue({
                where: jest.fn().mockReturnThis(),
                select: jest.fn().mockReturnThis(),
                getRawOne: jest.fn().mockResolvedValue({ attribute_option_id: 3 }),
                });

                // giả lập chỉ tìm được 1 thuộc tính trong DB, nhưng remove yêu cầu 2
                mockProductAttributeMapRepository.find.mockResolvedValue([
                { attribute_id: 1 },{ attribute_id: 10 }]);
                const body = {
                category_ids: [1],
                attributes: [{ attribute_id: 10, attribute_option_ids: [1] }], // attribute update có id 10
                skus: [{ id: 1, attributes: [], price: 100 }],
                remove_attributes: [10,20], // remove trùng với attribute update
                } as any;

                await expect(service.updateProductGrpc(1, body, { company_id: 1 } as any))
                .rejects.toThrow(
                    new HttpException(
                    'Giá trị trong mảng xóa của thuộc tính không thể chứa mảng update',
                    HttpStatus.BAD_REQUEST,
                    ),
                );
            });
          it('should throw if sku attributes contain duplicates', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
            mockProductSkuRepository.findOne.mockResolvedValue({ id: 99 }); // giả sử có default sku
            const body = {
            category_ids: [1],
            attributes: [],
            remove_attributes: [],
            skus: [
                {
                id: 0,
                price: 100,
                attributes: [
                    { attribute_id: 1, attribute_option_id: 101 },
                    { attribute_id: 1, attribute_option_id: 101 }, // bị trùng
                ],
                images: [],
                discount_amount: 0,
                },
            ],
            name: 'Product',
            code: 'PRD001',
            price: 100,
            } as any;

            await expect(service.updateProductGrpc(1, body, { company_id: 1 } as any))
            .rejects.toThrow(
                new HttpException(
                'Các tùy chọn thuộc tính của biến thể trùng nhau',
                HttpStatus.BAD_REQUEST,
                ),
            );
        });
        it('should throw if remove_attributes but still has skus and no attributes', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
            mockProductSkuRepository.findOne.mockResolvedValue(null); // không có default
            mockProductSkuRepository.count.mockResolvedValue(1);

            mockProductAttributeMapRepository.createQueryBuilder.mockReturnValue({
            where: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            getRawOne: jest.fn().mockResolvedValue({ attribute_option_id: 1 }),
            });

            const body = {
            category_ids: [1],
            attributes: [], // không có attributes
            skus: [{ id: 1, attributes: [], price: 100 }],
            remove_attributes: [10], // có yêu cầu remove
            } as any;

            await expect(service.updateProductGrpc(1, body, { company_id: 1 } as any))
            .rejects.toThrow(
                new HttpException(
                'Còn biến thể nên không thể xóa được thuộc tính! Nếu muốn xóa hết thuộc tính thì vui lòng xóa hết biến thể của sản phẩm',
                HttpStatus.BAD_REQUEST,
                ),
            );
        });
        it('should throw if product does not exist', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue(null);
            await expect(
            service.updateProductGrpc(1, { category_ids: [], attributes: [], skus: [] } as any, { company_id: 1 } as any)
            ).rejects.toThrow(new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST));
        });
        it('should throw if product is deleted', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.DELETED } as any);
            await expect(
            service.updateProductGrpc(1, { category_ids: [], attributes: [], skus: [] } as any, { company_id: 1 } as any)
            ).rejects.toThrow(new HttpException('Sản phẩm đã bị xóa rồi', HttpStatus.BAD_REQUEST));
        });
         it('should throw if updateSku length !== totalSku', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
            mockProductSkuRepository.findOne.mockResolvedValue(null); // không có default
            mockProductSkuRepository.count.mockResolvedValue(2);

            const body = {
            category_ids: [1],
            attributes: [{ attribute_id: 1, attribute_option_ids: [1] }],
            skus: [{ id: 1, attributes: [], price: 100 }],
            remove_attributes: []
            } as any;

            await expect(service.updateProductGrpc(1, body, { company_id: 1 } as any))
            .rejects.toThrow(new HttpException('Số lượng biến thể không đúng', HttpStatus.BAD_REQUEST));
        });
        it('should throw if attribute count mismatch', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
            mockProductSkuRepository.findOne.mockResolvedValue(null); // không có default
            mockProductSkuRepository.count.mockResolvedValue(1);

            mockProductAttributeMapRepository.createQueryBuilder.mockReturnValue({
            where: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            getRawOne: jest.fn().mockResolvedValue({ attribute_option_id: 2 }),
            });

            
            const body = {
                category_ids: [1],
                attributes: [{ attribute_id: 1, attribute_option_ids: [1] }],
                skus: [{ id: 1, attributes: [], price: 100 }],
                remove_attributes: []
            } as any;

            await expect(service.updateProductGrpc(1, body, { company_id: 1 } as any))
            .rejects.toThrow(new HttpException('Số lượng thuộc tính không đúng', HttpStatus.BAD_REQUEST));
        });
        it('should update product successfully no sku or sku =1', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
            mockProductSkuRepository.findOne.mockResolvedValue({ id: 99 }); // có default sku
            mockProductRepository.save.mockResolvedValue({ id: 1, name: 'Updated Product' });
            
            jest.spyOn(service as any, 'validateProductAndAttributeAndSkuGrpc').mockResolvedValue(testValidGRPC);
            jest.spyOn(dataSource, 'transaction').mockImplementation(async (cb: any) => cb(mockEntityUpdateGRPC));
            mockEntityUpdateGRPC.getRepository
                .mockReturnValueOnce(mockProductRepository) // ProductEntity
                .mockReturnValueOnce(mockProductSkuRepository) // ProductSkuEntity
                .mockReturnValueOnce(mockProductAttributeMapRepository) // ProductAttributeMapEntity
                .mockReturnValueOnce(mockProductSkuAttributeMapRepository); // ProductSkuAttributeMapRepository

            mockProductSkuRepository.findOne.mockResolvedValue({ id: 99 });
            mockProductSkuRepository.create.mockResolvedValue(mockProductSku);
            mockProductSkuRepository.save.mockResolvedValue(mockProductSku);

            mockProductAttributeMapRepository.create.mockReturnValue(mockProductSku);
            mockProductAttributeMapRepository.save.mockResolvedValue(mockProductSku);
            const body = {
            category_ids: [1],
            attributes: [{
                attribute_id: 1,
                value:'reeeee',
                attribute_option_ids: [1],
                },
                {
                    value:'reeeee',
                    attribute_id: 2,
                    attribute_option_ids: [3],
                },
                {
                    value:'reeeddddee',
                    attribute_id: 0,
                    attribute_option_ids: [3],
                }
            ],
            skus: [
            ],
            name: 'Updated Product',
            code: 'PRD001',
            price: 200,
            remove_attributes: [],
            } as any;

            const result = await service.updateProductGrpc(1, body, { company_id: 1 } as any);

            expect(result).toEqual(mockProduct);
            expect(mockProductRepository.save).toHaveBeenCalled();
        })
        it('should update product successfully', async () => {
            mockProductRepository.findOneByCondition.mockResolvedValue({ id: 1, status: PRODUCT_STATUS.ACTIVE } as any);
            mockProductSkuRepository.findOne.mockResolvedValue({ id: 99 }); // có default sku
            mockProductRepository.save.mockResolvedValue({ id: 1, name: 'Updated Product' });
            
            jest.spyOn(service as any, 'validateProductAndAttributeAndSkuGrpc').mockResolvedValue(testValidGRPC);
            jest.spyOn(dataSource, 'transaction').mockImplementation(async (cb: any) => cb(mockEntityUpdateGRPC));
            mockEntityUpdateGRPC.getRepository
                .mockReturnValueOnce(mockProductRepository) // ProductEntity
                .mockReturnValueOnce(mockProductSkuRepository) // ProductSkuEntity
                .mockReturnValueOnce(mockProductAttributeMapRepository) // ProductAttributeMapEntity
                .mockReturnValueOnce(mockProductSkuAttributeMapRepository); // ProductSkuAttributeMapRepository

            mockProductSkuRepository.findOne.mockResolvedValue({ id: 99 });

            mockProductRepository.create.mockReturnValue(mockProduct);
            mockProductRepository.save.mockResolvedValue(mockProduct);

            mockProductSkuAttributeMapRepository.update.mockResolvedValue([{id:1}]);
            mockProductAttributeMapRepository.update.mockResolvedValue([{id:1}]);
            
            mockProductSkuAttributeMapRepository.create.mockResolvedValue([{id:1}]);
            mockProductAttributeMapRepository.create.mockResolvedValue([{id:1}]);

            
            mockProductSkuRepository.save.mockResolvedValue(mockProductSku);
            mockProductAttributeMapRepository.create.mockResolvedValue([{id:1}]);
            mockProductSkuAttributeMapRepository.create.mockResolvedValue([{id:1}]);
            
            const body = {
            category_ids: [1],
            attributes: [{
                attribute_id: 1,
                value:'reeeee',
                attribute_option_ids: [1],
                },
                {
                    value:'reeeee',
                    attribute_id: 2,
                    attribute_option_ids: [3],
                },
                {
                    value:'reeeddddee',
                    attribute_id: 0,
                    attribute_option_ids: [3],
                }
            ],
            skus: [
                { id:0, price: 100, attributes: [{id:3, value:'11111', attribute_option_id:2}], images: [], discount_amount: 0 },
                { id: 10, price: 200, attributes: [{id:3, value:'11111', attribute_option_id:5}], images: [], discount_amount: 0 }
            ],
            name: 'Updated Product',
            code: 'PRD001',
            price: 200,
            remove_attributes: [],
            } as any;

            const result = await service.updateProductGrpc(1, body, { company_id: 1 } as any);

            expect(result).toEqual(mockProduct);
            expect(mockProductRepository.save).toHaveBeenCalled();
        });
    })
    describe('getListProducts', () => {
        const mockProducts = [
            { id: 1, product_type: 1, course_id: null },
            { id: 2, product_type: 2, course_id: null },
            ];
            const mockEnrichedProducts = [
            {
            ...mockProducts[0],
            course_id: null,
            combo_details: [],
            is_assigned_course: false,
            },
            {
            ...mockProducts[1],
            course_id: 'COURSE123',
            combo_details: [
                {
                id: 1,
                product_id: 2,
                product_skus_id: 1,
                quantity: 2,
                status: 1,
                },
            ],
            is_assigned_course: true,
            },
        ];

            const mockFormattedProducts = [
                {
                ...mockEnrichedProducts[0],
                images: ['image1.jpg'],
                price: 100000,
                has_discount: false,
                discount_value: 0,
                combo_products: [],
                },
                {
                ...mockEnrichedProducts[1],
                images: ['image2.jpg'],
                price: 200000,
                has_discount: true,
                discount_value: 10000,
                combo_products: [
                    {
                    id: 1,
                    product_skus_id: 1,
                    quantity: 2,
                    product_name: 'Combo Product',
                    },
                ],
                },
            ];
            const mockBestSelling = [1, 2, 3];
        beforeEach(() => {
             
            const mockQb = {
            clone: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            limit: jest.fn().mockReturnThis(),
            offset: jest.fn().mockReturnThis(),
            getRawMany: jest.fn().mockResolvedValue(mockProducts),
            getCount: jest.fn().mockResolvedValue(mockProducts.length),
            };
            jest.spyOn(service as any, 'buildProductQuery')
            .mockResolvedValue(mockQb);
            
            jest.spyOn(service as any, 'getProductSelectFields')
            .mockReturnValue(['product.id', 'product.name', 'product.code', 'product.price_min']);
            
            jest.spyOn(service as any, 'sortBestSelling')
            .mockResolvedValue(mockProducts);
            
            jest.spyOn(service as any, 'enrichProductsWithMapping')
            .mockResolvedValue(mockProducts);
            
            jest.spyOn(service as any, 'formatProductsWithComboDetails')
            .mockResolvedValue(mockProducts);
            
            
        })
        it('should return list of products with pagination', async () => {
            const query = {
            status: 1,
            category_id: 1,
            price_from: 0,
            price_to: 0,
            discount: 0,
            price_sort: 0,
            best_selling_sort: 0,
            // product_type: null,
            is_combo: 0,
            is_gift: 0,
            app_id: 1,
            key_search: '',
            page: 1,
            limit: 10,
            is_course_assigned: -1,
            } as any;
            mockTtlOrderService.getListProductBestSeller.mockResolvedValue([]);
            const result = await service.getListProducts(query);

            expect(result).toEqual({
            limit: 10,
            total_record: mockProducts.length,
            list: mockProducts,
            });
        });

        it('should filter by product_type when provided', async () => {
            const query = {
            page: 1,
            limit: 10,
            best_selling_sort: 0,
            product_type: 1,
            is_course_assigned: -1,
            } as any;

            mockTtlOrderService.getListProductBestSeller.mockResolvedValue([]);
            const result = await service.getListProducts(query);

            expect(result.list).toHaveLength(2);
            expect(result.list[0].product_type).toBe(1);
        });
    });
    describe('deleteProduct', () => {
        it('should delete product successfully', async () => {
            // Arrange
            const productId = 1;
            const mockInactiveProduct = { ...mockProduct, status: PRODUCT_STATUS.INACTIVE };
            mockProductRepository.findOneByCondition.mockResolvedValue(mockInactiveProduct);
            mockProductSkuRepository.findByProductId.mockResolvedValue([]);
            mockProductSkuRepository.findByProductIdAndStatus.mockResolvedValue([]);

            // Act
            await service.deleteProduct(productId, mockTokenData);

            // Assert
            expect(mockProductRepository.saveProduct).toHaveBeenCalled();
        });
    });

    describe('getProduct', () => {
        it('should throw error if product does not exist', async () => {
            // Arrange
            const productId = 999;
            mockProductRepository.exists.mockResolvedValue(false);

            // Act & Assert
            await expect(service.getProduct(productId, mockTokenData)).rejects.toThrow(
                new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST),
            );
        });

        it('should return product if it exists', async () => {
            const resultExpect = {};
            // Arrange
            const productId = 1;
            mockProductRepository.exists.mockResolvedValue(true); // Adjust based on your actual implementation
            mockProductRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

           mockProductComboReposity.find.mockResolvedValue([]);
            // Set up the mock to return the product when getOne is called
            mockQueryBuilder.getOne.mockResolvedValue({
                ...mockProduct,
                attribute_maps: [
                    {
                        attribute_option_id: 1,
                    },
                    {
                        attribute_option_id: 2,
                    },
                ],
                sku_attribute_maps: [
                    {
                        attribute_option_id: 1,
                    },
                    {
                        attribute_option_id: 2,
                    },
                ],
            }); // Ensure getOne returns the mock product

            const mockGrpcData = []
            mockTtlProductMapService.getListProductMapByProductIds.mockReturnValue(
                of({ status: 200, message: 'OK', data: mockGrpcData })
            );
            (callGrpcClient as jest.Mock).mockResolvedValue(mockGrpcData);
            const attributeOptions = [
                { attribute_option_id: 1 },
                { attribute_option_id: 2 },
            ]
            mockAttributeOptionRepository.find.mockResolvedValue(attributeOptions);

            const result = await service.getProduct(productId, mockTokenData);
            // Act & Assert
            // expect(callGrpcClient).toHaveBeenCalled();
            expect(result.result.attribute_maps).toEqual(attributeOptions);
        });
    });
    describe('validateProductAndAttributeAndSku', () => {
        it('should return attributes and SKUs if all validations pass', async () => {
            const category_id = 1;
            const productAttributes: any[] = [{ attribute_id: 1 }];
            const skus: any[] = [{ attributes: [{ attribute_id: 1 }] }];
            const company_id = 1;
            const productCode = 'PRODUCT001';
            const productId = 1;

            mockProductRepository.findOne.mockResolvedValueOnce(mockProduct);     // lần gọi thứ hai
            mockCategoryRepository.findOne.mockResolvedValueOnce({ id: category_id, status: CATEGORY_STATUS.ACTIVE });
            

            service.getAttributeAndAttributeOptionByAttributeId = jest.fn().mockResolvedValueOnce([{ id: 1, name: 'Color' }]);
            service.checkValidProductAttribute = jest.fn().mockReturnValue(productAttributes);
            service.checkValidSkusAndAttribute = jest.fn().mockReturnValue(skus);

            const result = await service.validateProductAndAttributeAndSku(
                category_id,
                productAttributes,
                skus,
                company_id,
                productCode,
                productId,
            );

            expect(result).toBeDefined();
            expect(result.findCategory).toBeDefined();
            expect(result.listNewProductAttributeCreate).toEqual(expect.any(Array));
            expect(result.lisNewProductSkuCreate).toEqual(expect.any(Array));
        });

        const testValidateWithDifferentScenarios = async (
            categoryId,
            productAttributes,
            skus,
            companyId,
            productCode,
            productId,
            expectedError,
        ) => {
            mockProductRepository.findOne.mockResolvedValue({ id: productId });
            mockCategoryRepository.findOne.mockResolvedValue({ id: categoryId, status: CATEGORY_STATUS.ACTIVE });

            if (productCode === 'EXISTING_CODE') {
                mockProductRepository.findOne.mockResolvedValue({}); // Existing product with the same codede
            } else if (skus.length > 0 && skus[0].attributes[0].attribute_id === 2) {
                // Simulate SKU attributes not matching
                throw new HttpException(
                    'Một hoặc nhiều thuộc tính tùy chọn của biến thể không thuộc về thuộc tính của sản phẩm',
                    HttpStatus.BAD_REQUEST,
                );
            } else if (productAttributes.length === 0) {
                mockCategoryRepository.findOne = jest.fn().mockResolvedValue(null); // Simulate category not existing
            }

            await expect(
                service.validateProductAndAttributeAndSku(categoryId, productAttributes, skus, companyId, productCode, productId),
            ).rejects.toThrow(expectedError);
        };

        it('should throw an exception if category does not exist', async () => {
            await testValidateWithDifferentScenarios(
                99,
                [],
                [],
                1,
                'PRODUCT001',
                1,
                new HttpException('Danh mục không tồn tại', HttpStatus.BAD_REQUEST),
            );
        });

        it('should throw an exception if product code is already used', async () => {
            mockProductRepository.findOne = jest.fn().mockResolvedValueOnce({ id: 1 }).mockResolvedValueOnce({ id: 1 });
            await expect(service.validateProductAndAttributeAndSku(1, [], [], 1, 'EXISTING_CODE', 1)).rejects.toThrow(HttpException);
        });

        it('should throw an exception if SKU attributes do not match product attributes', async () => {
            const productAttributes: any[] = [
                {
                    attribute_id: 1,
                },
            ];
            const skus: any[] = [
                {
                    attributes: [
                        {
                            attribute_id: 2,
                        },
                    ],
                },
            ];
            await expect(service.validateProductAndAttributeAndSku(1, productAttributes, skus, 1, 'EXISTING_CODE', 1)).rejects.toThrow(
                HttpException,
            );
        });

        it('should throw an exception if product does not exist', async () => {
            mockProductRepository.findOne = jest.fn().mockReturnValueOnce(null);
            await expect(service.validateProductAndAttributeAndSku(1, [], [], 1, 'EXISTING_CODE', 1)).rejects.toThrow(HttpException);
        });

        it('should throw an exception if category does not exist', async () => {
            mockProductRepository.findOne.mockReturnValueOnce({ id: 1 });
            mockCategoryRepository.findOne.mockReturnValueOnce(null);
            await expect(service.validateProductAndAttributeAndSku(1, [], [], 1, 'EXISTING_CODE', 1)).rejects.toThrow(HttpException);
        });
    });
});