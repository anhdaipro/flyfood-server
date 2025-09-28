import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In } from 'typeorm';
import { ProductSkuAttributeDto } from '../product/dto/create-product.dto';
import { ProductSkuRepository } from '@database/repositories/product_sku.reposity';
import { ProductRepository } from '@database/repositories/product.reposity';
import { CategoryRepository } from '@database/repositories/category.reposity';
import { ProductAttributeMapRepository } from '@database/repositories/product_attribute_map.reposity';
import { ProductSkuAttributeMapRepository } from '@database/repositories/product_sku_attribute_map.entity';
import { AttributeRepository } from '@database/repositories/attribute.reposity';
import { AttributeOptionRepository } from '@database/repositories/attribute_option.reposity';
import { TokenData } from '@common/interfaces/auth.interfare';
import { PRODUCT_STATUS } from '@common/constant/product';
import { CATEGORY_STATUS } from '@common/constant/category';
import { CreateProductSkuDto, ProductSkuDto, ProductSkuDtoGrpc } from './dto/create-product-sku.dto';
import { CountTabProductSkusDto, GetProductSkusDto } from './dto/get-product-skus.dto';
import { FunctionUtil } from '@common/utils/func.until';
import { ProductSkuEntity } from '@database/entities/product_sku.entity';
import { ProductSkuAttributeMapEntity } from '@database/entities/product_sku_attribute_map.entity';
import { UpdateProductSkuDto } from './dto/update-product-sku.dto';
import { AttributeEntity } from '@database/entities/attribute.entity';
import { ProductEntity } from '@database/entities/product.entity';
import { AttributeOptionEntity } from '@database/entities/attribute_option.entity';
import { ProductResponse, ProductSkuResponse } from './response/get-list-product-sku.response';
import { ATTRIBUTE_OPTION_STATUS, ATTRIBUTE_STATUS } from '@common/constant/attribute';

@Injectable()
export class ProductSkusService {
    constructor(
        private readonly productSkuRepository: ProductSkuRepository,
        @InjectDataSource()
        private readonly dataSource: DataSource,
        private readonly productRepository: ProductRepository,
        private readonly categoryRepository: CategoryRepository,
        private readonly productAttributeMapsRepository: ProductAttributeMapRepository,
        private readonly productSkuAttributeMapsRepository: ProductSkuAttributeMapRepository,
        private readonly attributeRepository: AttributeRepository,
        private readonly attributeOptionRepository: AttributeOptionRepository,
    ) {}

    async create(createProductSkuDto: CreateProductSkuDto, user: TokenData) {
        const { product_id, skus, branch_id } = createProductSkuDto;
        
        const product = await this.productRepository.findOneBy({ id: product_id, status: PRODUCT_STATUS.ACTIVE });
        if (!product) throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);

        const findCategory = await this.categoryRepository.findOne({
            where: { id: product.category_id, status: CATEGORY_STATUS.ACTIVE },
        });

        if (!findCategory) throw new HttpException('Danh mục không tồn tại', HttpStatus.BAD_REQUEST);

        await this.validateSkus(skus, product_id);

        // await this.saveSkus(skus, product_id, findCategory.code, product.code, branch_id);

        // update min max price product
        await this.productRepository.update(product_id, {
            price_min: Math.min(...[...skus, { price: product.price_min }].map((sku) => sku?.price || 0)),
            price_max: Math.max(...[...skus, { price: product.price_max }].map((sku) => sku?.price || 0)),
        });
    }

    async findAll(query: GetProductSkusDto) {
        const { product_id, key_search, attribute_id, page, limit, status } = query;
        const qb = this.getBaseQuery().orderBy('pu.id', 'ASC');

        if (product_id && +product_id !== -1) {
            qb.where('pu.product_id = :product_id', { product_id });
        }

        if (key_search) {
            qb.andWhere('pu.sku LIKE :key_search', { key_search: `%${key_search}%` });
        }

        if (attribute_id && +attribute_id !== -1) {
            qb.andWhere('puam.attribute_id = :attribute_id', { attribute_id });
        }

        if (status && status !== -1) {
            qb.andWhere('pu.status = :status', { status });
        }

        const [data, total_record] = await qb
            .take(limit)
            .skip((page - 1) * limit)
            .getManyAndCount();

        return {
            data: data,
            total_record,
        };
    }

    async findOne(id: number) {
        const product_sku = await this.getBaseQuery().where('pu.id = :id', { id }).getOne();

        if (!product_sku) {
            throw new HttpException('Biến thể sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        }

        return product_sku;
    }

    async count(query: CountTabProductSkusDto) {
        const { product_id, key_search, attribute_id } = query;
        const qb = this.dataSource
            .createQueryBuilder()
            .select('pu.status', 'status')
            .addSelect('COUNT(DISTINCT pu.id)', 'count')
            .from(ProductSkuEntity, 'pu')
            .leftJoin(ProductSkuAttributeMapEntity, 'psam', 'psam.product_sku_id = pu.id')
            .groupBy('pu.status');

        if (product_id && +product_id !== -1) {
            qb.where('pu.product_id = :product_id', { product_id });
        }

        if (key_search) {
            qb.andWhere('pu.sku LIKE :key_search', { key_search: `%${key_search}%` });
        }

        if (attribute_id && +attribute_id !== -1) {
            qb.andWhere('psam.attribute_id = :attribute_id', { attribute_id });
        }

        const result = await qb.getRawMany<{ status: number; count: number }>();
        const mapCount = new Map<number, number>();
        for (const item of result) {
            mapCount.set(item.status, item.count*1);
        }
        return {
            total_active: mapCount.get(CATEGORY_STATUS.ACTIVE) || 0,
            total_inactive: mapCount.get(CATEGORY_STATUS.INACTIVE) || 0,
        };
    }

    async changeStatus(id: number) {
        const pu = await this.productSkuRepository.findOneBy({ id, status: PRODUCT_STATUS.ACTIVE });

        if (!pu) throw new HttpException('Biến thể sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);

        await this.productSkuRepository.update(
            { id },
            { status: pu.status === PRODUCT_STATUS.INACTIVE ? PRODUCT_STATUS.ACTIVE : PRODUCT_STATUS.INACTIVE },
        );
    }

    async remove(id: number) {
        const pu = await this.productSkuRepository.findOneBy({ id });

        if (!pu) throw new HttpException('Biến thể sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);

        await this.productSkuRepository.update({ id }, { status: PRODUCT_STATUS.DELETED });
    }

    async update(id: number, updateProductSkuDto: UpdateProductSkuDto) {
        const { images, price, attributes } = updateProductSkuDto;
        // Find the product SKU to update
        const existingSku = await this.productSkuRepository.findOne({
            where: { id },
        });

        if (!existingSku) {
            throw new HttpException('Biến thể sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        }

        const product_id = existingSku.product_id;

        // If product_id is provided, verify the product exists
        const product = await this.productRepository.findOneBy({ id: product_id });
        if (!product) {
            throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        }

        const findCategory = await this.categoryRepository.findOne({
            where: { id: product.category_id, status: CATEGORY_STATUS.ACTIVE },
        });

        if (!findCategory) {
            throw new HttpException('Danh mục không tồn tại', HttpStatus.BAD_REQUEST);
        }

        const skus = [
            {
                attributes,
                images,
                price,
            },
        ];

        await this.validateSkus(skus, product_id);

        await this.productSkuAttributeMapsRepository.delete({ product_id });

        await this.productSkuRepository.update(
            { id },
            {
                images: images ? JSON.stringify(images) : existingSku.images,
                price: price || existingSku.price,
            },
        );

        const psam:ProductSkuAttributeMapEntity[] = [];

        attributes.forEach((a) => {
            const productSkuAttributeMap = new ProductSkuAttributeMapEntity();
            productSkuAttributeMap.attribute_id = a.attribute_id;
            productSkuAttributeMap.product_id = product_id;
            productSkuAttributeMap.attribute_option_id = a.attribute_option_id;
            productSkuAttributeMap.product_sku_id = id;

            psam.push(productSkuAttributeMap);
        });

        await this.productRepository.update(product_id, {
            price_min: Math.min(...[...skus, { price: product.price_min }].map((sku) => sku?.price || 0)),
            price_max: Math.max(...[...skus, { price: product.price_max }].map((sku) => sku?.price || 0)),
        });

        await this.productSkuAttributeMapsRepository.save(psam);
    }

    async createOrUpdateProductSkuGrpc(createOrUpdateProductSkuDto: {
        product_id: number;
        skus: Array<{
            id?: number;
            price: ProductSkuDto['price'];
            images: ProductSkuDto['images'];
            attributes: ProductSkuAttributeDto[];
            weight: number;
            dimension_length: number;
            dimension_width: number;
            dimension_height: number;
        }>;
    }) {
        const { product_id, skus } = createOrUpdateProductSkuDto;

        // Validate product and category existence
        const product = await this.productRepository.findOneBy({
            id: product_id,
            status: PRODUCT_STATUS.ACTIVE,
        });
        if (!product) {
            throw new HttpException('Sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
        }

        const category = await this.categoryRepository.findOne({
            where: {
                id: product.category_id,
                status: CATEGORY_STATUS.ACTIVE,
            },
        });
        if (!category) {
            throw new HttpException('Danh mục không tồn tại', HttpStatus.BAD_REQUEST);
        }

        // Separate SKUs into create and update operations
        const skusToCreate:ProductSkuDtoGrpc[] = [];
        const skusToUpdate:ProductSkuDtoGrpc[] = [];

        for (const sku of skus) {
            if (sku.id) {
                skusToUpdate.push(sku);
            } else {
                skusToCreate.push(sku);
            }
        }

        // Handle create operations
        if (skusToCreate.length > 0) {
            await this.validateSkus(skusToCreate, product_id);
           
        }

        // Handle update operations in bulk
        if (skusToUpdate.length > 0) {
            await Promise.all(
                skusToUpdate.map(async (sku) => {
                    const productSku = await this.productSkuRepository.findOne({ where: { id: sku.id } });

                    if (!productSku) {
                        throw new HttpException('Biến thể sản phẩm không tồn tại', HttpStatus.BAD_REQUEST);
                    }
                    // Update SKU details
                    await this.productSkuRepository.update(
                        { id: sku.id },
                        {
                            images: sku.images ? JSON.stringify(sku.images) : undefined,
                            price: sku.price || undefined,
                            weight: sku.weight || undefined,
                            dimension_length: sku.dimension_length || undefined,
                            dimension_width: sku.dimension_width || undefined,
                            dimension_height: sku.dimension_height || undefined,
                        },
                    );

                    // Bulk update attribute mappings
                    await this.productSkuAttributeMapsRepository.delete({ product_sku_id: sku.id });
                    if (sku.attributes?.length > 0) {
                        await Promise.all(
                            sku.attributes.map((attr) =>
                                this.productSkuAttributeMapsRepository.update(
                                    { product_sku_id: sku.id, attribute_id: attr.attribute_id },
                                    {
                                        attribute_id: attr.attribute_id,
                                        attribute_option_id: attr.attribute_option_id,
                                    },
                                ),
                            ),
                        );
                    }
                }),
            );
        }

        return {
            skus_created: skusToCreate.length,
            skus_updated: skusToUpdate.length,
        };
    }

    



    async validateSkus(skus: ProductSkuDto[], product_id: number) {
        const productAttributes = await this.productAttributeMapsRepository
            .createQueryBuilder('pam')
            .leftJoinAndMapOne('pam.attribute', AttributeEntity, 'a', 'a.id = pam.attribute_id')
            .leftJoinAndMapOne('pam.attribute_option', AttributeOptionEntity, 'ao', 'ao.id = pam.attribute_option_id')
            .where('pam.product_id = :product_id', { product_id })
            .select(['a.name', 'ao.value', 'pam.attribute_id', 'pam.attribute_option_id'])
            .getMany();

        const attributes = await this.attributeRepository.findBy({
            id: In(skus.map((sku) => sku.attributes.map((attr) => attr.attribute_id)).flat()),
        });
        const attributeInActive = attributes.filter((attr) => attr.status !== ATTRIBUTE_STATUS.ACTIVE);

        if (attributeInActive.length) {
            throw new HttpException(
                `Thuộc tính ${attributeInActive.map((v) => v.name).join(', ')} đang không hoạt động hoặc đã bị xóa`,
                HttpStatus.BAD_REQUEST,
            );
        }

        const attributeOptions = await this.attributeOptionRepository.findBy({
            id: In(skus.map((sku) => sku.attributes.map((attr) => attr.attribute_option_id)).flat()),
        });

        const attributeOptionInActive = attributeOptions.filter((ao) => ao.status !== ATTRIBUTE_OPTION_STATUS.ACTIVE);

        if (attributeOptionInActive.length) {
            throw new HttpException(
                `Giá trị ${attributeOptionInActive.map((v) => v.value).join(', ')} đang không hoạt động hoặc đã bị xóa`,
                HttpStatus.BAD_REQUEST,
            );
        }

        // Check for existing attribute combinations
        const existingCombinationsQb = this.dataSource
            .createQueryBuilder(ProductSkuAttributeMapEntity, 'psam')
            .leftJoinAndMapOne('psam.attribute', AttributeEntity, 'a', 'psam.attribute_id = a.id')
            .leftJoinAndMapOne('psam.attribute_option', AttributeOptionEntity, 'ao', 'psam.attribute_option_id = ao.id')
            .select(['a.name', 'ao.value', 'psam.attribute_id', 'psam.attribute_option_id']);

        existingCombinationsQb.where('psam.product_id = :product_id', { product_id });

        const existingCombinations = await existingCombinationsQb.getMany();

        // Create a map of existing combinations for faster lookup
        const existingCombinationsMap = new Map<string, boolean>();
        existingCombinations.forEach((combo) => {
            const key = `${combo.attribute_id}-${combo.attribute_option_id}`;
            existingCombinationsMap.set(key, true);
        });

        // Validate each SKU's attributes
        for (const sku of skus) {
            if (!sku.attributes || sku.attributes.length === 0) {
                throw new HttpException('Thuộc tính biến thể không được để trống', HttpStatus.BAD_REQUEST);
            }

            // Create a map of allowed attribute_option_ids for each attribute_id
            const allowedAttributeOptions = productAttributes.reduce(
                (acc, attr) => {
                    if (!acc[attr.attribute_id]) {
                        acc[attr.attribute_id] = new Set();
                    }
                    acc[attr.attribute_id].add(attr.attribute_option_id);
                    return acc;
                },
                {} as Record<number, Set<number>>,
            );

            // Check for duplicate attributes within the same SKU
            const seenAttributes = new Set<string>();

            for (const attr of sku.attributes) {
                const key = `${attr.attribute_id}-${attr.attribute_option_id}`;

                // Check if this combination already exists in database
                // if (existingCombinationsMap.has(key)) {
                //     const existingCombo = existingCombinations.find(
                //         (combo) => combo.attribute_id === attr.attribute_id && combo.attribute_option_id === attr.attribute_option_id,
                //     );
                //     throw new HttpException(
                //         `Biến thể với thuộc tính ${existingCombo['attribute'].name} - ${existingCombo['attribute_option'].value} đã tồn tại`,
                //         HttpStatus.BAD_REQUEST,
                //     );
                // }

                // Check for duplicates within the same SKU
                if (seenAttributes.has(key)) {
                    throw new HttpException('Không thể sử dụng cùng một thuộc tính nhiều lần trong một biến thể', HttpStatus.BAD_REQUEST);
                }
                seenAttributes.add(key);
            }
            console.log(sku.attributes)
            console.log(allowedAttributeOptions)
            for (const attr of sku.attributes) {
                // Check if attribute is allowed for this product
                if (!allowedAttributeOptions[attr.attribute_id]) {
                    throw new HttpException(
                        `Thuộc tính ${attributes.find((a) => a.id === attr.attribute_id)?.name || attr.attribute_id} không được phép sử dụng cho sản phẩm này`,
                        HttpStatus.BAD_REQUEST,
                    );
                }

                // Check if attribute option is allowed for this attribute
                if (!allowedAttributeOptions[attr.attribute_id].has(attr.attribute_option_id)) {
                    // throw new HttpException(
                    //     `Giá trị ${attributeOptions.find((ao) => ao.id === attr.attribute_option_id)?.value || attr.attribute_option_id} không được phép sử dụng cho thuộc tính ${productAttributes.find((attr) => attr.attribute_id === attr.attribute_id)['attribute'].name}`,
                    //     HttpStatus.BAD_REQUEST,
                    // );
                }
            }

            // Check if all required attributes are present
            // const skuAttributeIds = new Set(sku.attributes.map((attr) => attr.attribute_id));
            // const requiredAttributeIds = new Set(productAttributes.map((attr) => attr.attribute_id));

            // for (const requiredAttrId of requiredAttributeIds) {
            //     if (!skuAttributeIds.has(requiredAttrId)) {
            //         throw new HttpException(`Thiếu thuộc tính bắt buộc với ID ${requiredAttrId}`, HttpStatus.BAD_REQUEST);
            //     }
            // }
        }
    }

    private getBaseQuery() {
        return this.dataSource
            .createQueryBuilder()
            .from(ProductSkuEntity, 'pu')
            .leftJoinAndMapMany('pu.attributes', ProductSkuAttributeMapEntity, 'puam', 'puam.product_sku_id = pu.id')
            .leftJoinAndMapOne('puam.attribute', AttributeEntity, 'a', 'a.id = puam.attribute_id')
            .leftJoinAndMapOne('pu.product', ProductEntity, 'p', 'p.id = pu.product_id')
            .leftJoinAndMapOne('puam.attribute_option', AttributeOptionEntity, 'ao', 'ao.id = puam.attribute_option_id')
            .select(['pu.id', 'pu.sku', 'pu.price', 'pu.status', 'pu.images', 'pu.is_default', 'pu.company_id'])
            .addSelect([
                'puam.id',
                'a.id',
                'a.name',
                'a.description',
                'a.status',
                'a.type',
                'a.is_filterable',
                'a.normalized_value',
                'p.name',
                'p.code',
                'p.id',
                'p.status',
                'p.category_id',
                'p.company_id',
                'p.price_min',
                'p.price_max',
                'p.description',
                'p.images',
                'ao.id',
                'ao.value',
                'ao.display_order',
                'ao.attribute_id',
                'ao.status',
            ]);
    }


    async findSkusByProductId(product_id: Array<number>, status: number) {
        const qb = this.dataSource
            .createQueryBuilder()
            .from(ProductSkuEntity, 'pu')
            .where('pu.product_id IN (:...product_id)', { product_id })
            .leftJoinAndMapMany('pu.attributes', ProductSkuAttributeMapEntity, 'puam', 'puam.product_sku_id = pu.id')
            .leftJoinAndMapOne('puam.attribute', AttributeEntity, 'a', 'a.id = puam.attribute_id')
            .leftJoinAndMapOne('pu.product', ProductEntity, 'p', 'p.id = pu.product_id')
            .leftJoinAndMapOne('puam.attribute_option', AttributeOptionEntity, 'ao', 'ao.id = puam.attribute_option_id')
            .select(['pu.id', 'pu.sku', 'pu.price', 'pu.status', 'pu.images', 'pu.is_default'])
            .addSelect([
                'puam.id',
                'a.id',
                'a.name',
                'a.description',
                'a.status',
                'a.type',
                'a.is_filterable',
                'a.normalized_value',
                'p.name',
                'p.code',
                'p.id',
                'p.status',
                'p.price_min',
                'p.price_max',
                'p.description',
                'p.images',
                'ao.id',
                'ao.value',
                'ao.display_order',
                'ao.attribute_id',
            ]);

        if (status && +status !== -1) {
            qb.andWhere('pu.status = :status', { status });
        }

        const data = await qb.getMany();

        return data;
    }

    async getProductSkuByIds(ids: number[], status: number): Promise<ProductSkuEntity[]> {
        const queryBuilder = this.productSkuRepository
        .createQueryBuilder('pu')
        .where('pu.id IN (:...ids)', { ids })
        
        if (status && +status !== -1) {
            queryBuilder.andWhere('pu.status = :status', { status });
        }

        const result = await queryBuilder.getMany();
    
        return result;
    }
}
