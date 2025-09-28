/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { isNumber } from 'class-validator';
import {
    ChangeSortDto,
    UpdateProductAttributeDto,
    UpdateProductDto,
    UpdateProductSkuDefaultDto,
    UpdateProductSkuDto,
} from './dto/update-product.dto';
import { GetListProductResponse, IGetListProducts, ProductComboResponse } from './response/get-list.response';
import { CategoryEntity } from '@database/entities/category.entity';
import { AttributeEntity } from '@database/entities/attribute.entity';
import { ProductSkuEntity } from '@database/entities/product_sku.entity';
import { ProductAttributeMapEntity } from '@database/entities/product_attribute_map.entity';
import { ProductEntity } from '@database/entities/product.entity';
import { ProductSkuAttributeMapEntity } from '@database/entities/product_sku_attribute_map.entity';
import { CreateProductDto, ProductAttributeDto, ProductSkuDto } from './dto/create-product.dto';
import { TokenData } from '@common/interfaces/auth.interfare';
import { checkUniqueProperties } from '@common/utils/func_help';
import { DataSource, EntityManager, In, Not, Repository } from 'typeorm';
import { ProductRepository } from '@database/repositories/product.reposity';
import { CategoryRepository } from '@database/repositories/category.reposity';
import { ProductSkuRepository } from '@database/repositories/product_sku.reposity';
import { AttributeRepository } from '@database/repositories/attribute.reposity';
import { AttributeOptionRepository } from '@database/repositories/attribute_option.reposity';
import { ProductComboMapRepository } from '@database/repositories/product_combo_map.reposity';
import { PRODUCT_STATUS } from '@common/constant/product';
import { AttributeOptionEntity } from '@database/entities/attribute_option.entity';
import { ProductComboMapEntity } from '@database/entities/product_combo_map.entity';
import { PRODUCT_TYPE } from '@common/constant/product.enum';
import { StringUtil } from '@common/utils/string.util';
import { PRODUCT_COMBO_MAP_STATUS } from '@common/constant/product_combo_map';
import { ChangeStatusProductDto } from './dto/change-status-product.dto';
import { FunctionUtil } from '@common/utils/func.until';
import { ProductAttributeMapRepository } from '@database/repositories/product_attribute_map.reposity';
import { ProductSkuAttributeMapRepository } from '@database/repositories/product_sku_attribute_map.entity';
import { CountTabDTO, GetProductsDto } from './dto/list-products.dto';
import { BOOLEAN } from '@common/constant';
import { CATEGORY_STATUS } from '@common/constant/category';
import { ATTRIBUTE_OPTION_STATUS, ATTRIBUTE_STATUS, ATTRIBUTE_TYPE } from '@common/constant/attribute';

export interface ProductDetailRawOne extends ProductEntity {
    category: CategoryEntity | null;
    attributes: AttributeEntity[];
    skus: ProductSkuEntity[];
    attribute_maps: ProductAttributeMapEntity[];
    sku_attribute_maps: ProductSkuAttributeMapEntity[];
}

interface IAttributeAndAttributeOptionEntity extends AttributeEntity {
    attribute_options: AttributeOptionEntity[];
}

interface ProductMap {
    product_type: number;
    source_type: number;
    course_id: string;
    course_setup: string;
    reference_product_id: string;
}
@Injectable()
export class ProductService {
    constructor(
        @InjectDataSource()
        private readonly dataSource: DataSource,
        private readonly productRepository: ProductRepository,
        private readonly categoryRepository: CategoryRepository,
        private readonly productSkuRepository: ProductSkuRepository,
        private readonly attributeRepository: AttributeRepository,
        private readonly productAttributeMapRepository: ProductAttributeMapRepository,
        private readonly productSkuAttributeMapRepository: ProductSkuAttributeMapRepository,
        private readonly attributeOptionRepository: AttributeOptionRepository,
        private readonly productComboMapRepository: ProductComboMapRepository,
    ) { }

    async createProduct(body: CreateProductDto, user: TokenData) {
        /**
         * Tạo sản phẩm gốc (có thể có biến thể)
         * B1: Check xem danh mục được chọn có tồn tại hay đang active hay không
         * B2: Check xem đủ thông tin để tạo sản phẩm hay không (tên sản phẩm)
         * B3: Check xem danh sách thuộc tính có thuộc tính nào không tồn tại hay không
         * B4: Tạo một entity product với các thông tin được truyền vào
         * B5: Check xem biến thể có tồn tại hay không nếu không có biến thể nào được tạo thì sẽ tạo một biến thể default, nếu có biến thể thì check xem thuộc tính của biến thể có nằm trong thuộc tính của sản phẩm gốc hay không
         * SKU: category_code + product_code + số lượng biến thể i (nếu có) + branch_id
         * B6: Tạo thuộc tính sản phẩm gốc (product_attribute)
         * B7: Tạo biến thể (product_sku)
         * B8: Tạo thuộc tính của biến thể (product_sku_attribute)
         */
        const {
            branch_id,
            category_id,
            attributes,
            skus,
            sku_code,
            name,
            price,
            code,
            images,
            images_mobile,
            description,
            short_description,
            product_combo,
            base_unit_id,
            weight,
            type,
            dimension_length,
            dimension_width,
            dimension_height,
        } = body;

        const { findCategory, listNewProductAttributeCreate, lisNewProductSkuCreate } = await this.validateProductAndAttributeAndSku(
            category_id,
            attributes,
            skus,
            branch_id,
            code,
            0,
        );


        const result = await this.dataSource.transaction(async (manager) => {
            //Kiểm tra xem danh mục có tồn tại và active hay không
            const productRepository = manager.getRepository(ProductEntity);
            const productSkuRepository = manager.getRepository(ProductSkuEntity);
            const productAttributeMapRepository = manager.getRepository(ProductAttributeMapEntity);
            const productSkuAttributeMapRepository = manager.getRepository(ProductSkuAttributeMapEntity);
            const productComboMapRep = manager.getRepository(ProductComboMapEntity);

            //Tạo sản phẩm gốc
            const prices = skus.map((x) => x.price);

            const product = productRepository.create({
                name: name,
                category_id: category_id,
                category_path: findCategory.path,
                code: code.trim(),
                images: images ? JSON.stringify(images) : JSON.stringify([]),
                images_mobile: images_mobile ? JSON.stringify(images_mobile) : JSON.stringify([]),
                status: PRODUCT_STATUS.ACTIVE,
                description: description || '',
                short_description: short_description || '',
                price_min: skus.length ? Math.min(...prices) : price,
                price_max: skus.length ? Math.max(...prices) : price,
                normalized_value: StringUtil.generateNormalizedValue(name, code),
                is_combo: product_combo.length ? 1 : 0,
                base_unit_id,
                branch_id,
                type
            });

            //Tạo thuộc tính sản phẩm gốc
            const productSaved = await productRepository.save(product);

            if (product_combo.length) {
                product_combo.map(async (item) => {
                    const productComboMap = productComboMapRep.create({
                        product_id: productSaved.id,
                        product_skus_id: item.product_skus_id,
                        quantity: item.quantity,
                        status: PRODUCT_COMBO_MAP_STATUS.ACTIVE,
                    });
                });
                await productComboMapRep.save(product_combo);
            }


            //v2:
            if (listNewProductAttributeCreate.length) {
                await productAttributeMapRepository.save(
                    listNewProductAttributeCreate.map((productAttribute: ProductAttributeMapEntity) => {
                        productAttribute.product_id = productSaved.id;
                        return productAttribute;
                    }),
                );
            }

            // Tạo biến thể
            // Nếu không có biến thể thì tạo một biến thể default
            if (skus.length <= 1) {
                const productSku = productSkuRepository.create({
                    branch_id: branch_id,
                    product_id: productSaved.id,
                    price: price,
                    is_default: 1,
                    sku: sku_code || `${branch_id}${findCategory.code.trim()}${code.trim()}`,
                    status: PRODUCT_STATUS.ACTIVE,
                    images: images.length ? JSON.stringify(images) : JSON.stringify([]),
                    weight: weight,
                    dimension_height: dimension_height,
                    dimension_length: dimension_length,
                    dimension_width: dimension_width,
                    discount_amount: skus[0]?.discount_amount > 0 ? price - skus[0]?.discount_amount : 0,
                    discount_percent:
                        skus[0]?.price > 0
                            ? skus[0]?.discount_amount
                                ? Math.max(0, ((price - skus[0]?.discount_amount) / skus[0]?.price) * 100)
                                : 0
                            : 0,
                    total_amount: skus[0]?.discount_amount || price,
                });
                await productSkuRepository.save(productSku);
            } else {
                const listProductSku = await productSkuRepository.save(
                    lisNewProductSkuCreate.map((productSku, index) => {
                        productSku.product_id = productSaved.id;
                        productSku.sku =
                            sku_code ||
                            FunctionUtil.generateSKU(
                                findCategory.code,
                                productSaved.code.trim(),
                                branch_id,
                                index + 1, // + pvLengthOfP +
                            ); // `${user.branch_id}${findCategory.code.trim()}${code.trim()}${index}`
                        return productSku;
                    }),
                );

                // Tạo thuộc tính biến thể
                const listProductSkuAttribute: ProductSkuAttributeMapEntity[] = [];
                listProductSku.map((productSku) => {
                    productSku.product_sku_attribute_maps.map((productSkuAttribute) => {
                        productSkuAttribute.product_sku_id = productSku.id;
                        productSkuAttribute.product_id = productSaved.id;
                        listProductSkuAttribute.push(productSkuAttribute);

                        return productSkuAttribute;
                    });
                });

                await productSkuAttributeMapRepository.save(listProductSkuAttribute);
            }
            // await callGrpcClient(
            //     this.ttlProductMapService.createOrUpdateProductMap({
            //         id: undefined,
            //         product_id: productSaved.id.toString(),
            //         reference_product_id: product_map.reference_product_id.toString(),
            //         product_type: +product_map.product_type,
            //         source_type: +product_map.source_type,
            //         course_id: product_map.course_id.toString(),
            //         course_setup: product_map.course_setup.toString(),
            //     }),
            // );
            return productSaved;
        });

        return result;
    }

    async changeStatus(id: number, body: ChangeStatusProductDto) {
        /**
         * B1: Kiểm tra sản phẩm có tồn tại và active hay không
         * B2: Kiểm tra biến thể có tồn tại hay không
         * B3: Nếu có biến thể thì thay đổi trạng thái của biến thể
         * B4: Thay đổi trạng thái của sản phẩm
         */
        const product = await this.productRepository.findOneBy({ id });
        if (!product) throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        if (product.status === PRODUCT_STATUS.DELETED) throw new HttpException('Sản phẩm đã bị xóa rồi', HttpStatus.BAD_REQUEST);

        product.status = body.status;

        const productSku = await this.productSkuRepository.find({ where :{id} });

        if (productSku.length) {
            const productSkuList: ProductSkuEntity[] = [];
            for (const sku of productSku) {
                sku.status = body.status;
                productSkuList.push(sku);
            }
            await this.productSkuRepository.save(productSkuList);
        }
        await this.productRepository.save(product);
    }

    async deleteProduct(id: number, user: TokenData) {
        /**
         * B1: kiểm tra xem sản phẩm có tồn tại hay không
         * B2: Kiểm tra xem danh sách biến thể đã chuyển thành inactive chưa
         * B3: Kiểm tra xem sản phẩm có nằm trong hợp đồng hay không
         * B4: Nếu không nằm trong hợp đồng thì xóa sản phẩm
         */
        const product = await this.productRepository.findOneBy({ id });
        if (!product) throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        // if (product.status !== PRODUCT_STATUS.INACTIVE)
        //     throw new HttpException('Sản phẩm đang active hoặc đã bị xóa rồi', HttpStatus.BAD_REQUEST);

        //Kiểm tra danh sách biến thể đã inactive hết chưa
        const totalSku = await this.productSkuRepository.findBy({product_id:id});
        // const productSku = await this.productSkuRepository.findByProductIdAndStatus(id, PRODUCT_STATUS.INACTIVE);
        // if (productSku.length !== totalSku.length)
        //     throw new HttpException('Sản phẩm có biến thể chưa chuyển thành inactive', HttpStatus.BAD_REQUEST);

        //B3: Kiểm tra trong họp đồng (làm sau)

        if (product.status === PRODUCT_STATUS.ACTIVE) {
            product.status = PRODUCT_STATUS.INACTIVE;
        } else {
            product.status = PRODUCT_STATUS.DELETED;
        }

        const productSkuList: ProductSkuEntity[] = [];
        if (totalSku.length) {
            for (const sku of totalSku) {
                // sku.status = PRODUCT_STATUS.DELETED;

                if (sku.status === PRODUCT_STATUS.ACTIVE) {
                    sku.status = PRODUCT_STATUS.INACTIVE;
                } else {
                    sku.status = PRODUCT_STATUS.DELETED;
                }

                productSkuList.push(sku);
            }
            await this.productSkuRepository.save(productSkuList);
        }

        await this.productRepository.save(product);
    }

    async getProduct(
        id: number,
        user: TokenData,
    ): Promise<{
        result: ProductDetailRawOne;
        attributeOptions: AttributeOptionEntity[];
        productSkus: ProductComboResponse[];
    }> {
        /**
         * B1: Kiểm tra sản phẩm có tồn tại hay không
         * B2: Lấy thông tin sản phẩm gốc
         * B3: Lấy thông tin biến thể
         */
        const existingProduct = await this.productRepository.findOne({
            where: { id: id, status: Not(PRODUCT_STATUS.DELETED), },
        });
        if (!existingProduct) throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);

        // const productMap = await callGrpcClient(this.ttlInventoryService.getDetailProductMap({ product_id: id }));
        const category = await this.categoryRepository.findOne({
            where: {
                id: existingProduct.category_id,
            },
        })
    
        const aProductAttributeMap = await this.productAttributeMapRepository.find({
            where: {
                product_id: id
            },
        })
        const aProductSkuAttributeMap = await this.productSkuAttributeMapRepository.find({
            where: {
                product_id: id
            },
        })
        const aSku = await this.productSkuRepository.find({
            where: {
                product_id: id
            },
        })
        const aAttributeId = aProductAttributeMap.map(item => item.attribute_id);
        const aAttribute = await this.attributeRepository.find({
            where: {
                id: In(aAttributeId)
            },
        })
        const result: ProductDetailRawOne ={
            ...existingProduct,
            category: category,
            attribute_maps: aProductAttributeMap,
            sku_attribute_maps: aProductSkuAttributeMap,
            skus: aSku,
            attributes:aAttribute
        }
        // get all attribute option id of each sku and productAttributeMapRepository
        const setAttributeOptionIds: Set<number> = new Set([
            ...result.attribute_maps.map((x) => x.attribute_option_id),
            ...result.sku_attribute_maps.map((x) => x.attribute_option_id),
        ]);

        const attributeOptions = await this.attributeOptionRepository.find({
            where: { id: In(Array.from(setAttributeOptionIds)) },
        });

        const productCombo = await this.productComboMapRepository.find({
            where: { product_id: id, status: PRODUCT_COMBO_MAP_STATUS.ACTIVE },
        });

        var productSkus = [];
        if (productCombo.length) {

            productSkus = await this.productSkuRepository
                .createQueryBuilder('ps')
                .select(['pcm.id AS id', 'ps.id AS product_skus_id', 'p.name AS name', 'ps.price AS price', 'pcm.quantity AS quantity'])
                .leftJoin(ProductEntity, 'p', 'p.id = ps.product_id')
                .leftJoin(ProductComboMapEntity, 'pcm', 'pcm.product_skus_id = ps.id')
                .where('ps.id IN (:...ids)', { ids: productCombo.map((x) => x.product_skus_id) })
                .andWhere('pcm.product_id = :product_id', { product_id: id })
                .getRawMany();
        }

        // const productComboIds = productSkus.map((x) => +x.id);

        // const productMapCombo = await callGrpcClient(
        //     this.ttlProductMapService.getListProductMapByProductIds({ product_ids: productComboIds }),
        // );

        // const productCombos = productMapCombo.reduce(
        //     (acc, cur) => {
        //         acc[cur.product_id] = cur; // ✅ Gán vào Object, tránh empty items
        //         return acc;
        //     },
        //     {} as Record<string, any>, // 👈 Khởi tạo bằng Object thay vì Array
        // );

        // productSkus = productSkus.map((x) => {
        //     return {
        //         ...x,
        //         reference_product_id: productCombos[x.id]?.reference_product_id,
        //         product_type: productCombos[x.id]?.product_type,
        //         source_type: productCombos[x.id]?.source_type,
        //         course_id: productCombos[x.id]?.course_id,
        //         course_setup: productCombos[x.id]?.course_setup,
        //     };
        // });

        // var app: AppEntity[] = [];

        // const appObjectExisting = await this.appObjectMapRepository.find({
        //     where: {
        //         object_id: id,
        //         object_type: OBJECT_TYPE_ENUM.PRODUCT
        //     }
        // })

        // if (appObjectExisting) {
        //     app = await this.appRepository.find({
        //         where: {
        //             id: In(appObjectExisting.map((v) => v.app_id)),
        //         },
        //         order: { id: 'ASC' }
        //     });
        // }
        return { result: result, attributeOptions: attributeOptions, productSkus: productSkus};
    }

    async getListProducts(query: GetProductsDto) {
        const {
            status,
            category_id,
            price_from,
            price_to,
            discount,
            price_sort,
            best_selling_sort,
            product_type,
            is_combo,
            is_gift,
            app_id,
            key_search,
            page,
            limit,
            is_course_assigned
        } = query;

        // Lấy danh sách sản phẩm bán chạy
        // const bestSellingIds = await callGrpcClient(
        //     this.ttlOrderService.getListProductBestSeller(best_selling_sort)
        // );

        // Xây dựng query với các bộ lọc
        const qb = await this.buildProductQuery({
            status,
            category_id,
            discount,
            app_id,
            key_search,
            is_combo,
            is_gift,
            price_sort
        });

       
        // Thực thi các query chính
        const [products, totalRecord] = await Promise.all([
            qb.clone()
                .select(this.getProductSelectFields())
                .limit(limit)
                .offset((page - 1) * limit)
                .getRawMany<IGetListProducts>(),
            qb.clone().getCount(),
        ]);

        const aId = products.map(item=>item.id)
        console.log(aId)
        // Xử lý và làm giàu dữ liệu sản phẩm
        let processedProducts = await this.sortBestSelling(products, best_selling_sort, []);
        processedProducts = await this.enrichProductsWithMapping(processedProducts);

        // Lọc theo loại sản phẩm và tính tổng cuối cùng
        let finalTotal = totalRecord;
        if ((+product_type) in PRODUCT_TYPE) {
            processedProducts = processedProducts.filter(item => item.product_type === +product_type);
            finalTotal = processedProducts.length;
        }

        if(is_course_assigned != -1) {
            processedProducts = processedProducts.filter(item =>
                is_course_assigned === BOOLEAN.TRUE ? item.course_id : !item.course_id
            );
            finalTotal = processedProducts.length;
        }

        // Thêm chi tiết combo và định dạng response
        const finalProducts = await this.formatProductsWithComboDetails(processedProducts, is_gift);

        return {
            limit: +limit,
            total_record: +finalTotal,
            list: finalProducts,
        };
    }

    private async buildProductQuery(filters: any) {
        const {
            status,
            category_id,
            discount,
            app_id,
            key_search,
            is_combo,
            is_gift,
            price_sort
        } = filters;

        const qb = this.productRepository
            .createQueryBuilder('p')
            .leftJoin(ProductSkuEntity, 'ps', 'ps.product_id = p.id')
            .innerJoin(CategoryEntity, 'c', 'c.id = p.category_id');

        // Áp dụng các bộ lọc
        if (status != -1) {
            qb.andWhere('p.status = :status', { status });
        }

        if (category_id && category_id > -1) {
            qb.andWhere('p.category_id = :category_id', { category_id });
        }

        if (discount && discount > -1) {
            if (discount === 1) {
                qb.andWhere('ps.discount_amount > 0');
            } else {
                qb.andWhere('ps.discount_amount = :discount', { discount });
            }
        }

        if (app_id && app_id > -1) {
            qb.andWhere('aom.app_id = :app_id', { app_id });
        }

        if (key_search?.trim()) {
            const normalizedSearch = StringUtil.generateNormalizedValue(key_search);
            qb.andWhere('p.normalized_value LIKE :key_search', { key_search: `%${normalizedSearch}%` });
        }

        if (is_combo != -1) {
            qb.andWhere('p.is_combo = :is_combo', { is_combo });
        }

        if (is_gift != -1) {
            qb.andWhere('ps.is_gift = :is_gift', { is_gift });
        }

        // Áp dụng sắp xếp
        if (price_sort === 0) {
            qb.orderBy('ps.total_amount', 'ASC');
        } else if (price_sort === 1) {
            qb.orderBy('ps.total_amount', 'DESC');
        }

        return qb;
    }

    private getProductSelectFields(): string[] {
        return [
            'p.id AS id',
            'p.branch_id AS branch_id',
            'p.category_id AS category_id',
            'p.category_path AS category_path',
            'p.code AS code',
            'p.name AS name',
            'p.images AS images',
            'p.images_mobile AS images_mobile',
            'p.price_min AS price_min',
            'p.price_max AS price_max',
            'p.status AS status',
            'c.name AS category_name',
            '(SELECT JSON_ARRAYAGG(id) FROM product_skus WHERE product_id = p.id) AS product_sku_ids',
            'ps.discount_amount AS discount_amount',
            'ps.discount_percent AS discount_percent',
            'ps.total_amount AS total_amount',
            'ps.price AS price_original',
            'p.is_combo AS is_combo',
            'p.is_mini_app AS is_mini_app',
            'p.created_at AS created_at',
            'p.updated_at AS updated_at',
        ];
    }

    private async enrichProductsWithMapping(products: any[]) {
        if (products.length === 0) return products;

        const productMapIds = products.map(item => item.id);
        // const productMaps = await callGrpcClient(
        //     this.ttlProductMapService.getListProductMapByProductIds({ product_ids: productMapIds })
        // );

        // Tạo lookup map để tối ưu hiệu suất
        // const productMapLookup = new Map(
        //     productMaps.map(item => [+item.product_id, {
        //         reference_product_id: item.reference_product_id,
        //         product_type: item.product_type,
        //         source_type: item.source_type,
        //         course_id: item.course_id,
        //     }])
        // );

        return products.map(product => ({
            ...product,
        }));
    }

    private async formatProductsWithComboDetails(products: any[], isGift?: number) {
        const comboProducts = products.filter(p => +p.is_combo === 1);
        let comboMap = {};

        if (comboProducts.length > 0) {
            const comboProductIds = comboProducts.map(x => x.id);
            const productComboMaps = await this.productComboMapRepository.find({
                where: { product_id: In(comboProductIds) },
            });

            if (productComboMaps.length > 0) {
                const comboDetails = await this.productComboMapRepository
                    .createQueryBuilder('pcm')
                    .select([
                        'ps.id AS id',
                        'pcm.product_id AS product_id',
                        'p.name AS name',
                        'ps.price AS price',
                        'pcm.quantity AS quantity'
                    ])
                    .innerJoin('product_skus', 'ps', 'ps.id = pcm.product_skus_id')
                    .innerJoin('products', 'p', 'p.id = ps.product_id')
                    .where('pcm.product_id IN (:...ids)', { ids: productComboMaps.map(x => x.product_id) })
                    .getRawMany();

                comboMap = comboDetails.reduce((acc, item) => {
                    const productId = item.product_id;
                    if (!acc[productId]) acc[productId] = [];
                    acc[productId].push(item);
                    return acc;
                }, {});
            }
        }

        return products.map(product => {
            const productSkuIds = this.safeJsonParse(product.product_sku_ids, []);
            const images = this.safeJsonParse(product.images, []);
            const imagesMobile = this.safeJsonParse(product.images_mobile, []);

            return new GetListProductResponse({
                ...product,
                category_name: product.category_name,
                sku_count: productSkuIds?.length || 0,
                product_sku_ids: productSkuIds,
                discount_amount: product.discount_amount,
                discount_percent: product.discount_percent,
                total_amount: product.total_amount,
                price_original: product.price_original,
                reference_product_id: product.reference_product_id,
                product_type: product.product_type,
                source_type: product.source_type,
                images,
                images_mobile: imagesMobile,
                images_web: images,
                is_gift: isGift == BOOLEAN.TRUE ? 1 : 0,
                product_combo: product.is_combo === 1
                    ? (comboMap[product.id] || []).map(p => new ProductComboResponse(p))
                    : [],
            });
        });
    }

    private safeJsonParse(jsonString: string, defaultValue: any = null) {
        try {
            return jsonString ? JSON.parse(jsonString) : defaultValue;
        } catch {
            return defaultValue;
        }
    }

    private async sortBestSelling(result: any[], best_selling_sort: number, best_selling_ids: number[]) {
        if (+best_selling_sort === 1) {
            result.sort((a, b) => {
                const indexA = best_selling_ids.indexOf(a.id);
                const indexB = best_selling_ids.indexOf(b.id);

                return (indexA === -1 ? Infinity : indexA) - (indexB === -1 ? Infinity : indexB);
            });
        }

        return result;
    }

    async updateProduct(id: number, body: UpdateProductDto, user: TokenData) {
        /**
         * B1: Kiểm tra sản phẩm có tồn tại hay không, nếu có tồn tại thì kiểm tra xem sản phẩm có bị xóa hay không
         * B2: Kiểm tra số lương biến thể ở trong danh sách biến thể + remove_skus có bằng số lượng biến thể của sản phẩm hay không
         * B3: Kiểm tra số lương thuộc tính có trong danh sách thuộc tính + remove_attributes có bằng số lượng thuộc tính của sản phẩm hay không
         * B4: Kiểm tra xem sản phẩm có nằm trong hợp đồng hay không nếu có thì không được thay đổi danh mục
         * B5: Kiểm tra xem danh sách remove_attributes có tồn tại trong danh sách attributes hay không
         * B6: Kiểm tra xem danh sách remove_skus có tồn tại trong danh sách skus hay không
         */
        const { category_id, attributes, skus, name, price, code, images, description, remove_attributes, branch_id } = body;

        const product = await this.productRepository.findOneBy({ id });
        if (!product) throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        if (product.status === PRODUCT_STATUS.DELETED) throw new HttpException('Sản phẩm đã bị xóa rồi', HttpStatus.BAD_REQUEST);

        //Kiểm tra xem sản phẩm có nằm trong hợp đồng hay không (làm sau)

        //Kiểm tra xem sản phẩm này có biến thể default hay không nếu có thì ko cần phải check
        const isHaveDefaultSku = await this.productSkuRepository.findOne({ where: { product_id: id, is_default: 1 } });
        const updateSku: UpdateProductSkuDto[] = skus.filter((x) => x.id && x.id > 0);
        //Lấy số lượng attribute_option_ids và kiểm tra
        let totalAttributeIds: number = 0;
        attributes.filter((x) => {
            if (x.attribute_id > 0 && x.attribute_option_ids) totalAttributeIds += x.attribute_option_ids.length;
        });

        if (!isHaveDefaultSku) {
            //Tính tổng số lượng biến thể vừa update vừa remove xem có đúng hay không
            const totalSku = await this.productSkuRepository.count({ where: { product_id: id, status: PRODUCT_STATUS.ACTIVE } });
            if (updateSku.length !== totalSku) {
                throw new HttpException('Số lượng biến thể không đúng', HttpStatus.BAD_REQUEST);
            }

            //Kiểm tra số lương thuộc tính ở trong danh sách thuộc tính + remove_attributes có bằng số lượng thuộc tính của sản phẩm hay không
            // const totalAttribute = await this.productAttributeMapRepository.countBy({ product_id: id});
            const totalAttribute = await this.productAttributeMapRepository
                .createQueryBuilder('pam')
                .where('pam.product_id = :id', { id })
                .select('count(DISTINCT pam.attribute_option_id)', 'attribute_option_id')
                .getRawOne();

            if (totalAttributeIds + remove_attributes.length !== +totalAttribute.attribute_option_id) {
                throw new HttpException('Số lượng thuộc tính không đúng', HttpStatus.BAD_REQUEST);
            }

            //Kiểm tra xem danh sách remove_attributes có tồn tại trong danh sách attributes hay không
            if (remove_attributes.length) {
                //Kiểm tra xem xóa hết thuộc tính nhưng vẫn còn biến thể
                if (skus.length && !attributes.length) {
                    throw new HttpException(
                        'Còn biến thể nên không thể xóa được thuộc tính! Nếu muốn xóa hết thuộc tính thì vui lòng xóa hết biến thể của sản phẩm',
                        HttpStatus.BAD_REQUEST,
                    );
                }
                const productAttributeList = await this.productAttributeMapRepository.find({
                    where: { product_id: id, attribute_id: In(remove_attributes) },
                });

                if (productAttributeList.length !== remove_attributes.length) {
                    throw new HttpException('Có thuộc tính không tồn tại', HttpStatus.BAD_REQUEST);
                }
            }
            //Kiểm tra xem danh sách remove_skus có tồn tại trong danh sách skus hay không
            // if (remove_skus.length) {
            //     const productSkuList = await this.productSkuRepository.find({ where: { product_id: id, id: In(remove_skus) } });

            //     if (productSkuList.length !== remove_skus.length) {
            //         throw new HttpException('Có biến thể không tồn tại', HttpStatus.BAD_REQUEST);
            //     }
            // }

            if (attributes.some((x) => remove_attributes.includes(x.id || 0))) {
                throw new HttpException('Giá trị trong mảng xóa của thuộc tính không thể chứa mảng update', HttpStatus.BAD_REQUEST);
            }
            // if (skus.map((x) => remove_skus.includes(x.id)).includes(true)) {
            //     throw new HttpException('Giá trị trong mảng xóa của biến thể không thể chứa mảng update', HttpStatus.BAD_REQUEST);
            // }
        }
        //  else {
        //     // if (updateSku.length || remove_skus.length) {
        //     //     throw new HttpException('Đang có giá trị default vui lòng không có update giá trị default đó', HttpStatus.BAD_REQUEST);
        //     // }
        // }
        //Kiểm tra xem các tùy chọn thuộc tính của biến thể có trùng nhau hay không
        const skuAttributeSet = new Set();
        for (const sku of skus) {
            sku.attributes.forEach((attr) => {
                const attrKey = `${attr.attribute_id}-${attr.attribute_option_id}`;
                if (skuAttributeSet.has(attrKey)) {
                    throw new HttpException('Các tùy chọn thuộc tính của biến thể trùng nhau', HttpStatus.BAD_REQUEST);
                }
                skuAttributeSet.add(attrKey);
            });
        }

        //Kiểm tra số lương biến thể ở trong danh sách biến thể + remove_skus có bằng số lượng biến thể của sản phẩm hay không

        const { findCategory } = await this.validateProductAndAttributeAndSku(
            category_id,
            attributes,
            skus,
            branch_id,
            code,
            product.id,
        );

        await this.dataSource.transaction(async (manager) => {
            //Kiểm tra xem danh mục có tồn tại và active hay không
            const productRepository = manager.getRepository(ProductEntity);
            const productSkuRepository = manager.getRepository(ProductSkuEntity);
            const productAttributeRepository = manager.getRepository(ProductAttributeMapEntity);
            const productSkuAttributeRepository = manager.getRepository(ProductSkuAttributeMapEntity);

            //Tạo sản phẩm gốc
            const productSkuList: ProductSkuEntity[] = [];
            const productAttributeList: ProductAttributeMapEntity[] = [];
            const productSkuAttributeList: ProductSkuAttributeMapEntity[] = [];
            const prices = skus.map((x) => x.price);

            if (!isHaveDefaultSku) {
                if (remove_attributes.length) {
                    await productAttributeRepository.delete({ product_id: id, attribute_id: In(remove_attributes) });
                }
                // if (remove_skus.length) {
                //     //Kiểm tra nếu nằm trong order thì sẽ không được xóa chỉ chuyển thành inactive (LÀM SAU)
                //     //if(Nếu có trong order)
                //     await productSkuRepository.update({ product_id: id, id: In(remove_skus) }, { status: PRODUCT_STATUS.DELETED });
                //     await productSkuAttributeRepository.delete({ product_sku_id: In(remove_skus) });
                // }
                if (!skus.length) {
                    //Tạo biến thể default
                    const productSku = productSkuRepository.create({
                        branch_id: branch_id,
                        product_id: id,
                        price: price,
                        is_default: 1,
                        sku: skus[0].sku_code || `${branch_id}${findCategory.code.trim()}${code.trim()}`,
                        status: PRODUCT_STATUS.ACTIVE,
                        images: images.length ? JSON.stringify(images) : JSON.stringify([]),
                        discount_amount: skus[0].discount_amount > 0 ? price - skus[0].discount_amount : 0,
                        discount_percent:
                            skus[0].price > 0
                                ? skus[0].discount_amount
                                    ? Math.max(0, ((price - skus[0].discount_amount) / skus[0].price) * 100)
                                    : 0
                                : 0,
                        total_amount: skus[0].discount_amount || price,
                    });
                    await productSkuRepository.save(productSku);
                }
            } else {
                //Nếu mà có danh sách biến thể thì sẽ xóa biến thể default
                if (skus.length) {
                    await this.productSkuRepository.delete({ product_id: id, is_default: 1 });
                }
            }

            const productUpdated = productRepository.create({
                id: id,
                name: name,
                category_id: category_id,
                category_path: findCategory.path,
                code: code.trim(),
                images: images ? JSON.stringify(images) : JSON.stringify([]),
                status: PRODUCT_STATUS.ACTIVE,
                description: description,
                price_min: skus.length ? Math.min(...prices) : price,
                price_max: skus.length ? Math.max(...prices) : price,
                normalized_value: StringUtil.generateNormalizedValue(name, code),
            });

            await productRepository.save(productUpdated);

            this.updateProductAttribute(attributes, id, productAttributeRepository);//update product attribute
            this.handleUpdateSku(id, skus, manager, body, findCategory)
        });
    }
    async handleUpdateSku(id:number, skus:UpdateProductSkuDto[], manager: EntityManager, body: UpdateProductDto, findCategory:CategoryEntity) {
        if(skus.length == 0 || id == 0){
            return;
        }
        const {branch_id, code} = body
        const productSkuList: ProductSkuEntity[] = []
        const productSkuAttributeList:ProductSkuAttributeMapEntity[] = []
        const productAttributeList:ProductAttributeMapEntity[] = []
        const productSkuRepository = manager.getRepository(ProductSkuEntity);
        const productAttributeRepository = manager.getRepository(ProductAttributeMapEntity);
        const productSkuAttributeRepository = manager.getRepository(ProductSkuAttributeMapEntity);
        const totalSku = await this.productSkuRepository.count({ where: { product_id: id } });
        const updatePromises: Promise<any>[] = [];
        let i = 0;
        for (const sku of skus) {
            if (!sku.id) {
                i++
                // CREATE NEW SKU
                const mProductSku = productSkuRepository.create({
                branch_id,
                product_id: id,
                price: sku.price,
                images: sku.images.length ? JSON.stringify(sku.images) : '',
                sku: sku.sku_code || `${branch_id}${findCategory.code.trim()}${code.trim()}`,
                status: PRODUCT_STATUS.ACTIVE,
                });
                productSkuList.push(mProductSku);
            }else{
                updatePromises.push(productSkuRepository.update(
                    {
                        id:sku.id,
                    },
                    {
                        branch_id,
                        product_id: id,
                        price: sku.price,
                        images: sku.images.length ? JSON.stringify(sku.images) : '',
                        sku: skus[0].sku_code || `${branch_id}${findCategory.code.trim()}${code.trim()}`, //Hỏi lại cách tạo sku khi update
                        status: PRODUCT_STATUS.ACTIVE,
                    },
                ))
            }

            for (const attribute of sku.attributes) {
                if (!sku.id) {
                    // CREATE NEW SKU
                    const mProductSkuAttribute = productSkuAttributeRepository.create({
                        product_sku_id: (totalSku + i),
                        product_id: id,
                        attribute_id: attribute.attribute_id,
                        attribute_option_id: attribute.attribute_option_id,
                    })
                    const mProductAttribute = productAttributeRepository.create({
                        product_id: id,
                        attribute_id: attribute.attribute_id,
                        attribute_option_id: attribute.attribute_option_id,
                    });
                    productSkuAttributeList.push(mProductSkuAttribute)
                    productAttributeList.push(mProductAttribute)
                    continue;
                }
                updatePromises.push(productSkuAttributeRepository.update(
                    {
                        product_sku_id: sku.id,
                    },
                    {
                        product_id: id,
                        attribute_id: attribute.attribute_id,
                        attribute_option_id: attribute.attribute_option_id,
                    },
                ));

                updatePromises.push(productAttributeRepository.update(
                    { product_id: id },
                    {
                        attribute_id: attribute.attribute_id,
                        attribute_option_id: attribute.attribute_option_id,
                    },
                ));
            }
        }
        await productSkuRepository.save(productSkuList);
        await productAttributeRepository.save(productAttributeList);
        await productSkuAttributeRepository.save(productSkuAttributeList);
        await Promise.all(updatePromises);
        
        
    }
    async updateProductAttribute(attributes: UpdateProductAttributeDto[], id: number, productAttributeRepository: Repository<ProductAttributeMapEntity>) {
        if(attributes.length == 0){
            return 
        }
        const productAttributeList:ProductAttributeMapEntity[] = [];
        for (const attribute of attributes) {
            const aOptionId = attribute.attribute_option_ids;
            if(!aOptionId){
                continue;
            }
            for (const option_id of aOptionId) {
                const newProductAttribute = productAttributeRepository.create({
                    id: attribute.id,
                    product_id: id,
                    attribute_id: attribute.attribute_id,
                    attribute_option_id: option_id,
                    value: attribute.value,
                });
                productAttributeList.push(newProductAttribute);
            }
        }
        await productAttributeRepository.save(productAttributeList);
    }


    async getProducts(ids: number[], status: number) {
        let products = await this.productRepository
            .createQueryBuilder('product')
            .where('product.id IN(:...ids)', { ids: ids })
            .select([
                'product.id',
                'product.name',
                'product.code',
                'product.category_id',
                'product.images',
                'product.images_mobile',
                'ps.id as product_sku_id',
                'ps.sku',
                'ps.price',
                'ps.branch_id',
                'ps.images',
                'ps.status',
                'ps.is_default',
                'ps.dimension_length',
                'ps.dimension_width',
                'ps.dimension_height',
                'ps.discount_amount',
                'ps.discount_percent',
                'ps.total_amount',
                'c.id as category_id',
                'c.name as category_name',
                'c.code as category_code',
                'c.parent_id as category_parent_id',
                'c.path as category_path',
                'c.status as category_status',
            ])
            .leftJoinAndMapMany('product.product_skus', ProductSkuEntity, 'ps', 'ps.product_id = product.id')
            .leftJoinAndMapOne('product.category', CategoryEntity, 'c', 'c.id = product.category_id')
            .getMany();

        const productComboMap = await this.productComboMapRepository.find({
            where: {
                product_id: In(ids),
                status: PRODUCT_COMBO_MAP_STATUS.ACTIVE,
            },
        });

        const productSkusIds = productComboMap.map((item) => +item.product_skus_id);

        let productSkusCombos = [];
        if (productComboMap.length) {
            productSkusCombos = await this.productSkuRepository
                .createQueryBuilder('ps')
                .select([
                    'pcm.id AS id',
                    'pcm.product_id AS product_id_map',
                    'ps.product_id AS product_id',
                    'ps.id AS product_skus_id',
                    'p.name AS name',
                    'ps.price AS price',
                    'pcm.quantity AS quantity',
                    'p.images AS images',
                    'p.category_id AS category_id',
                    'ps.sku AS product_sku_code',
                    'ps.dimension_length AS dimension_length',
                    'ps.dimension_width AS dimension_width',
                    'ps.dimension_height AS dimension_height',
                    'ps.weight AS weight',
                ])
                .leftJoin('products', 'p', 'p.id = ps.product_id')
                .leftJoin('product_combo_map', 'pcm', 'pcm.product_skus_id = ps.id')
                .where('ps.id IN (:...ids)', { ids: productSkusIds })
                .andWhere('pcm.product_id IN (:...product_ids)', { product_ids: ids })
                .andWhere('pcm.status = :status', { status: PRODUCT_COMBO_MAP_STATUS.ACTIVE })
                .getRawMany();
        }

        return products;
    }

    //Support function
    async validateProductAndAttributeAndSku(
        category_id: number,
        productAttributes: ProductAttributeDto[],
        skus: ProductSkuDto[],
        branch_id: number,
        productCode: string,
        productId: number,
    ): Promise<{
        findCategory: CategoryEntity;
        listNewProductAttributeCreate: ProductAttributeMapEntity[];
        lisNewProductSkuCreate: ProductSkuEntity[];
    }> {
        // CHECK DTO ATTRIBUTE AND SKU ATTRIBUTE
        checkUniqueProperties(productAttributes, ['attribute_id']);
        skus.map((sku) => checkUniqueProperties(sku.attributes, ['attribute_id']));

        //Kiểm tra xem số lượng thuộc tính có tồn tại hay trùng lặp hay không
        const attributeIds: number[] = productAttributes.map((x) => x.attribute_id);

        // check if attribute_id in sku attribute, it in attributes
        const skuAttributeIds: number[] = skus.map((x) => x.attributes.map((attr) => attr.attribute_id)).flat();

        const allAttributesValid = skuAttributeIds.every((id) => attributeIds.includes(id));
        if (!allAttributesValid) {
            throw new HttpException(
                'Một hoặc nhiều thuộc tính tùy chọn của biến thể không thuộc về thuộc tính của sản phẩm',
                HttpStatus.BAD_REQUEST,
            );
        }

        // check product if product_id exist
        if (productId) {
            const findProduct = await this.productRepository.findOne({
                where: { id: productId, branch_id: branch_id, status: Not(PRODUCT_STATUS.DELETED) },
            });

            if (!findProduct) throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        }

        // CHECK CATEGORY
        const findCategory = await this.categoryRepository.findOne({
            where: { id: category_id, branch_id: branch_id, status: CATEGORY_STATUS.ACTIVE },
        });
        if (!findCategory) throw new HttpException('Danh mục không tồn tại', HttpStatus.BAD_REQUEST);

        // CHECK ATTRIBUTE  valid
        let mapAttributeAndAttributeOptions = new Map<number, IAttributeAndAttributeOptionEntity>();
        let listNewProductAttributeCreate: ProductAttributeMapEntity[] = [];

        if (attributeIds.length) {
            // check attribute and attribute option for CRM
            const attributeAndAttributeOptions = await this.getAttributeAndAttributeOptionByAttributeId(attributeIds, branch_id);

            //attributeAndAttributeOptions to map
            mapAttributeAndAttributeOptions = new Map(attributeAndAttributeOptions.map((x) => [x.id, x]));

            listNewProductAttributeCreate = this.checkValidProductAttribute(
                productAttributes,
                attributeAndAttributeOptions,
                mapAttributeAndAttributeOptions,
            );
        }

        // CHECK SKUS valid
        const listNewProductSkuCreate: ProductSkuEntity[] = this.checkValidSkusAndAttribute(
            skus,
            mapAttributeAndAttributeOptions,
            branch_id,
        );

        return {
            findCategory: findCategory,
            listNewProductAttributeCreate: listNewProductAttributeCreate,
            lisNewProductSkuCreate: listNewProductSkuCreate,
        };
    }

    checkValidSkusAndAttribute(
        skus: ProductSkuDto[],
        mapAttributeAndAttributeOptions: Map<number, IAttributeAndAttributeOptionEntity>,
        branch_id: number,
    ): ProductSkuEntity[] {
        // tạo biến thể default
        if (!skus.length) return [];

        const listNewProductSkuCreate: ProductSkuEntity[] = [];

        skus.forEach((skuDto) => {
            const newProductSkuCreate = new ProductSkuEntity();
            newProductSkuCreate.product_id = 0;
            newProductSkuCreate.branch_id = branch_id;
            newProductSkuCreate.price = skuDto.price;
            newProductSkuCreate.images = JSON.stringify(skuDto.images);
            newProductSkuCreate.sku = '';
            newProductSkuCreate.status = PRODUCT_STATUS.ACTIVE;
            newProductSkuCreate.discount_amount = skuDto.discount_amount;
            newProductSkuCreate.discount_percent = skuDto.price > 0 ? Math.max(0, (skuDto.discount_amount / skuDto.price) * 100) : 0;
            newProductSkuCreate.total_amount = Math.max(0, (skuDto.price || 0) - (skuDto.discount_amount || 0));

            const listTemp = skuDto.attributes.map((attributeDto) => {
                const currentAttribute = mapAttributeAndAttributeOptions.get(attributeDto.attribute_id);
                console.log(currentAttribute)
                if (!currentAttribute) {
                    throw new HttpException('Thuộc tính của biến thể không tồn tại', HttpStatus.BAD_REQUEST);
                }

                if (![ ATTRIBUTE_TYPE.SELECT].includes(currentAttribute.type)) {
                    throw new HttpException('Thuộc tính của biến thể phải là thuộc tính select/multi-select', HttpStatus.BAD_REQUEST);
                }
                // check attribute option id in attribute ?
                if (!currentAttribute.attribute_options.some((option) => option.id == attributeDto.attribute_option_id)) {
                    throw new HttpException(
                        `Có thuộc tính tùy chọn không hợp lệ với thuộc tính [${currentAttribute.id}] ${currentAttribute.name}`,
                        HttpStatus.BAD_REQUEST,
                    );
                }

                const newProductSkuAttributeMap: ProductSkuAttributeMapEntity = new ProductSkuAttributeMapEntity();
                newProductSkuAttributeMap.attribute_id = attributeDto.attribute_id;
                newProductSkuAttributeMap.attribute_option_id = attributeDto.attribute_option_id;
                newProductSkuAttributeMap.product_id = 0;
                newProductSkuAttributeMap.product_sku_id = 0;

                return newProductSkuAttributeMap;
            });

            newProductSkuCreate.product_sku_attribute_maps = listTemp;
            listNewProductSkuCreate.push(newProductSkuCreate);
        });

        return listNewProductSkuCreate;
    }

    checkValidProductAttribute(
        productAttributes: ProductAttributeDto[],
        attributeAndAttributeOptions: IAttributeAndAttributeOptionEntity[],
        mapAttributeAndAttributeOptions: Map<number, IAttributeAndAttributeOptionEntity>,
    ): ProductAttributeMapEntity[] {
        if (attributeAndAttributeOptions.length !== productAttributes.length) {
            throw new HttpException('Có thuộc tính trùng lặp hoặc không tồn tại', HttpStatus.BAD_REQUEST);
        }

        // check attribute option
        const listNewProductAttributeCreate: ProductAttributeMapEntity[] = [];
        for (const attributeDto of productAttributes) {
            const currentAttribute = mapAttributeAndAttributeOptions.get(attributeDto.attribute_id);
            if (!currentAttribute) {
                throw new HttpException('Thuộc tính không tồn tại', HttpStatus.BAD_REQUEST);
            }

            if (currentAttribute.status !== ATTRIBUTE_STATUS.ACTIVE) {
                throw new HttpException('Chỉ được chọn thuộc tính có trạng thái hoạt động', HttpStatus.BAD_REQUEST);
            }

            // dùng value
            switch (currentAttribute.type) {
                case ATTRIBUTE_TYPE.NUMBER: {
                    if (!isNumber(attributeDto.value)) {
                        throw new HttpException('Giá trị thuộc tính phải là số', HttpStatus.BAD_REQUEST);
                    }
                    const newProductAttriButeMap: ProductAttributeMapEntity = new ProductAttributeMapEntity();
                    newProductAttriButeMap.attribute_id = attributeDto.attribute_id;
                    newProductAttriButeMap.attribute_option_id = 0;
                    newProductAttriButeMap.product_id = 0;
                    newProductAttriButeMap.value = attributeDto.value || '';
                    newProductAttriButeMap.name = '';

                    listNewProductAttributeCreate.push(newProductAttriButeMap);

                    break;
                }

                case ATTRIBUTE_TYPE.TEXT: {
                    if (!attributeDto.value?.length) {
                        throw new HttpException('Vui lòng nhập giá trị cho thuộc tính', HttpStatus.BAD_REQUEST);
                    }

                    const newProductAttriButeMap: ProductAttributeMapEntity = new ProductAttributeMapEntity();
                    newProductAttriButeMap.attribute_id = attributeDto.attribute_id;
                    newProductAttriButeMap.attribute_option_id = 0;
                    newProductAttriButeMap.product_id = 0;
                    newProductAttriButeMap.value = attributeDto.value || '';
                    newProductAttriButeMap.name = '';

                    listNewProductAttributeCreate.push(newProductAttriButeMap);

                    break;
                }
                case ATTRIBUTE_TYPE.SELECT: {
                    //hôm trước, api tạo sản phẩm, các thuộc tính của sản phẩm gốc, nếu ở dạng select thì vẫn được chọn nhiều option nha anh
                    if (!attributeDto.attribute_option_ids?.length) {
                        throw new HttpException('Dạng thuộc tính SELECT cần chọn một giá trị', HttpStatus.BAD_REQUEST);
                    }

                    // check attribute option id is valid and in attribute
                    // all element in attributeDto.attribute_option_ids must in currentAttribute.attribute_options
                    attributeDto.attribute_option_ids.map((attributeOptionId) => {
                        if (
                            !currentAttribute.attribute_options.some(
                                (option) => option.id === attributeOptionId && option.status === ATTRIBUTE_OPTION_STATUS.ACTIVE,
                            )
                        ) {
                            throw new HttpException(
                                'Thuộc tính tùy chọn không hợp lệ với thuộc tính : ' + currentAttribute.name,
                                HttpStatus.BAD_REQUEST,
                            );
                        }

                        const newProductAttriButeMap: ProductAttributeMapEntity = new ProductAttributeMapEntity();
                        newProductAttriButeMap.attribute_id = attributeDto.attribute_id;
                        newProductAttriButeMap.attribute_option_id = attributeOptionId;
                        newProductAttriButeMap.product_id = 0;
                        newProductAttriButeMap.value = '';
                        newProductAttriButeMap.name = '';

                        listNewProductAttributeCreate.push(newProductAttriButeMap);
                    });

                    break;
                }
                default:
                    // Handle unexpected attribute types if necessary
                    throw new HttpException('Loại thuộc tính không hợp lệ', HttpStatus.BAD_REQUEST);
            }
        }
        return listNewProductAttributeCreate;
    }

    async getAttributeAndAttributeOptionByAttributeId(attributeIds: number[], branch_id: number, status?: number) {
        if(attributeIds.length === 0) return [];
        const attributeAndAttributeOptionQuery = this.attributeRepository
            .createQueryBuilder('attribute')
            .leftJoinAndMapMany(
                'attribute.attribute_options',
                AttributeOptionEntity,
                'attribute_options',
                'attribute.id = attribute_options.attribute_id ',
            )
            .where('attribute.branch_id =:branch_id AND attribute.id IN (:attribute_ids)', {
                branch_id: branch_id,
                attribute_ids: attributeIds,
            });


        const attributeAndAttributeOptions = (await attributeAndAttributeOptionQuery.getMany()) as IAttributeAndAttributeOptionEntity[];
        return attributeAndAttributeOptions;
    }

    async validateProductAndAttributeAndSkuGrpc(
        category_id: number,
        productAttributes: ProductAttributeDto[],
        skus: ProductSkuDto[],
        branch_id: number,
        productCode: string,
        productId: number,
    ): Promise<{
        findCategory: CategoryEntity;
        listNewProductAttributeCreate: ProductAttributeMapEntity[];
        lisNewProductSkuCreate: ProductSkuEntity[];
    }> {
        // CHECK DTO ATTRIBUTE AND SKU ATTRIBUTE
        checkUniqueProperties(productAttributes, ['attribute_id']);
        skus.map((sku) => checkUniqueProperties(sku.attributes, ['attribute_id']));

        //Kiểm tra xem số lượng thuộc tính có tồn tại hay trùng lặp hay không
        const attributeIds: number[] = productAttributes.map((x) => x.attribute_id);

        // check if attribute_id in sku attribute, it in attributes
        const skuAttributeIds: number[] = skus.map((x) => x.attributes.map((attr) => attr.attribute_id)).flat();

        const allAttributesValid = skuAttributeIds.every((id) => attributeIds.includes(id));
        if (!allAttributesValid) {
            throw new HttpException(
                'Một hoặc nhiều thuộc tính tùy chọn của biến thể không thuộc về thuộc tính của sản phẩm',
                HttpStatus.BAD_REQUEST,
            );
        }

        // check product if product_id exist
        if (productId) {
            const findProduct = await this.productRepository.findOne({
                where: { id: productId, branch_id: branch_id, status: Not(PRODUCT_STATUS.DELETED) },
            });

            if (!findProduct) throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        }

        // CHECK CATEGORY
        const findCategory = await this.categoryRepository.findOne({
            where: { id: category_id, branch_id: branch_id, status: CATEGORY_STATUS.ACTIVE },
        });
        if (!findCategory) throw new HttpException('Danh mục không tồn tại', HttpStatus.BAD_REQUEST);

        // CHECK ATTRIBUTE  valid
        let mapAttributeAndAttributeOptions = new Map<number, IAttributeAndAttributeOptionEntity>();
        let listNewProductAttributeCreate: ProductAttributeMapEntity[] = [];

        if (attributeIds.length) {
            // check attribute and attribute option for CRM
            const attributeAndAttributeOptions = await this.getAttributeAndAttributeOptionByAttributeId(attributeIds, branch_id);

            //attributeAndAttributeOptions to map
            mapAttributeAndAttributeOptions = new Map(attributeAndAttributeOptions.map((x) => [x.id, x]));

            listNewProductAttributeCreate = this.checkValidProductAttribute(
                productAttributes,
                attributeAndAttributeOptions,
                mapAttributeAndAttributeOptions,
            );
        }

        // CHECK SKUS valid
        const listNewProductSkuCreate: ProductSkuEntity[] = this.checkValidSkusAndAttribute(
            skus,
            mapAttributeAndAttributeOptions,
            branch_id,
        );

        return {
            findCategory: findCategory,
            listNewProductAttributeCreate: listNewProductAttributeCreate,
            lisNewProductSkuCreate: listNewProductSkuCreate,
        };
    }


    async updateDefaultSku(user: TokenData, product_id: number, body: UpdateProductSkuDefaultDto) {
        console.log("🚀 ~ updateDefaultSku ~ body:", body)
        const {
            sku_id,
            weight,
            dimension_length,
            dimension_width,
            dimension_height,
            discount_amount,
            product_type,
            product_combo,
            images,
            images_mobile,
            short_description,
            sku_code,
            course_id,
            course_setup,
            reference_product_id,
            category_id,
            name,
            price,
            description,
        } = body;

        const [product, sku, productComboMapDelete] = await Promise.all([
            this.productRepository.findOne({
                where: { id: product_id },
            }),
            this.productSkuRepository.findOne({
                where: { id: sku_id, product_id: product_id },
            }),
            this.productComboMapRepository.find({
                where: { id: Not(In(product_combo.map((item) => item.id))), product_id: product_id },
            }),
        ]);

        if (!product || !sku) {
            throw new HttpException('Sản phẩm không tồn tại', HttpStatus.NOT_FOUND);
        }


        const result = await this.dataSource.transaction(async (manager) => {
            const productSkuRepository = manager.getRepository(ProductSkuEntity);
            const productComboMapRep = manager.getRepository(ProductComboMapEntity);
            const productRepository = manager.getRepository(ProductEntity);
            
            if (product.is_combo) {
                product_combo.map((item) => {
                    const productComboMap = productComboMapRep.create({
                        product_id: product_id,
                        product_skus_id: item.product_skus_id,
                        quantity: item.quantity,
                    });
                    
                });
                productComboMapRep.save(product_combo);

                if (productComboMapDelete.length) {
                    await productComboMapRep.delete({ id: In(productComboMapDelete.map((item) => item.id)) });
                }
            }

            sku.weight = weight || sku.weight;
            sku.dimension_length = dimension_length || sku.dimension_length;
            sku.dimension_width = dimension_width || sku.dimension_width;
            sku.dimension_height = dimension_height || sku.dimension_height;
            sku.images = images ? JSON.stringify(images) : JSON.stringify([]);
            sku.sku = sku_code || sku.sku;
            sku.price = price;
            sku.discount_amount = isNaN(Number(discount_amount)) || discount_amount < 0 ? 0 : Number(discount_amount);
            sku.discount_percent =
                price > 0 && sku.discount_amount > 0 ? Math.min(100, Math.max(0, (sku.discount_amount / price) * 100)) : 0;
            sku.total_amount = Math.max(0, price - sku.discount_amount);

            if (product.short_description !== short_description && short_description != null) {
                product.short_description = short_description;
            }

            product.images = images ? JSON.stringify(images) : JSON.stringify([]);
            product.images_mobile = images_mobile ? JSON.stringify(images_mobile) : JSON.stringify([]);
            product.category_id = category_id || product.category_id;
            product.name = name || '';
            product.normalized_value = StringUtil.generateNormalizedValue(name, sku_code);

            const updateProductType = {
                product_id: +product_id,
                product_type: +product_type,
                course_id,
                course_setup: course_setup || JSON.stringify({}),
                reference_product_id,
            };


            await productRepository.save(product);

            return await productSkuRepository.save(sku);

        });

        return result;
    }
}
