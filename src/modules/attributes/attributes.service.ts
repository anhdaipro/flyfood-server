import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In, Not } from 'typeorm';
import { AttributeCreateDto, AttributeUpdateDto } from './dto/attribute-create.dto';
import { AttributeCountByTabDto, AttributeListDto } from './dto/attribute-list.dto';
import { AttributeRepository } from '@database/repositories/attribute.reposity';
import { AttributeOptionRepository } from '@database/repositories/attribute_option.reposity';
import { ProductAttributeMapRepository } from '@database/repositories/product_attribute_map.reposity';
import { ProductSkuAttributeMapRepository } from '@database/repositories/product_sku_attribute_map.entity';
import { TokenData } from '@common/interfaces/auth.interfare';
import { ATTRIBUTE_OPTION_STATUS, ATTRIBUTE_STATUS, ATTRIBUTE_TYPE } from '@common/constant/attribute';
import { checkUniqueProperties } from '@common/utils/func_help';
import { AttributeEntity } from '@database/entities/attribute.entity';
import { StringUtil } from '@common/utils/string.util';
import { AttributeOptionEntity } from '@database/entities/attribute_option.entity';
import { AttributeCountResponseNew, AttributeListResponse, AttributeResponse } from './response/attribute.response';
import { ProductAttributeMapEntity } from '@database/entities/product_attribute_map.entity';
import { ProductSkuAttributeMapEntity } from '@database/entities/product_sku_attribute_map.entity';
@Injectable()
export class AttributesService {
    constructor(
        @InjectDataSource()
        private readonly dataSource: DataSource,
        private readonly attributeRepository: AttributeRepository,
        private readonly attributeOptionRepository: AttributeOptionRepository,
        private readonly productAttributeMapRepository: ProductAttributeMapRepository,
        private readonly productSkuAttributeMapRepository: ProductSkuAttributeMapRepository,
    ) {}

    async createAttribute(tokenData: TokenData, dto: AttributeCreateDto) {
        const {branch_id, name, description, type, is_filterable, attribute_options } = dto;

        // Kiểm tra các loại attribute
        if ([ATTRIBUTE_TYPE.TEXT, ATTRIBUTE_TYPE.NUMBER].includes(type) && attribute_options?.length) {
            throw new HttpException(`Type ${ATTRIBUTE_TYPE[type]} không cần giá trị`, HttpStatus.BAD_REQUEST);
        }

        if ([ATTRIBUTE_TYPE.SELECT].includes(type)) {
            if (!attribute_options?.length) {
                throw new HttpException('Danh sách giá trị không được để trống', HttpStatus.BAD_REQUEST);
            }
            checkUniqueProperties(attribute_options, ['display_order', 'value']);
        }

        return this.dataSource.transaction(async (transactionalEntityManager) => {
            // Kiểm tra xem thuộc tính đã tồn tại chưa
            const existingAttribute = await transactionalEntityManager.findOneBy(AttributeEntity, {
                name: name.trim(),
                branch_id,
                status: Not(ATTRIBUTE_STATUS.DELETED),
            });

            if (existingAttribute) {
                throw new HttpException('Thuộc tính đã tồn tại', HttpStatus.BAD_REQUEST);
            }

            // Tạo thuộc tính
            const attribute = transactionalEntityManager.create(AttributeEntity, {
                branch_id,
                name,
                normalized_value: StringUtil.generateNormalizedValue(name),
                description,
                type,
                is_filterable,
                status: ATTRIBUTE_STATUS.ACTIVE,
                log_old_data: JSON.stringify({}),
                log_branch_id: 0,
                log_user_id: tokenData.user_id,
            });

            const savedAttribute = await transactionalEntityManager.save(AttributeEntity, attribute);
            let savedAttributeOptions: AttributeOptionEntity[] = [];
            
            // Tạo các options nếu cần
            if ([ATTRIBUTE_TYPE.SELECT].includes(type) && attribute_options?.length) {
                const attributeOptions = attribute_options.map((option) => ({
                    attribute_id: savedAttribute.id,
                    value: option.value.toString(),
                    display_order: +option.display_order,
                    branch_id,
                }));
                savedAttributeOptions = await transactionalEntityManager.save(AttributeOptionEntity, attributeOptions);
            }
            return new AttributeResponse({
                ...savedAttribute,
                attribute_options: savedAttributeOptions,
            });
        });
    }

    async getListAttribute(tokenData: TokenData, dto: AttributeListDto) {
        
        const { data: result, total_record } = await this.attributeRepository.getListAttributes(dto);
        const aId = result.map(item => item.id)
        const aCountOption = await this.attributeOptionRepository.countRecordByArrAttributeId(aId)
        const mapCount = new Map<number, number>()
        for(const item of aCountOption) {
            mapCount.set(item.attribute_id, item.count*1)
        }
        const getListAttributeResponse = result.map((attribute: any) => {
            const total_option = mapCount.get(attribute.id) || 0
            return new AttributeListResponse({
                ...attribute,
                total_option: total_option,
            });
        });
        
       
        return {
            limit: dto.limit,
            total_record: +total_record,
            list: getListAttributeResponse,
        };
    }

    async getAttributeById(tokenData: TokenData, id: number) {
        

        const attribute = await this.attributeRepository.findOneBy({
            id,
            status: Not(ATTRIBUTE_STATUS.DELETED),
        });

        if (!attribute) {
            throw new HttpException('Thuộc tính không tồn tại', HttpStatus.BAD_REQUEST);
        }

        const attributeOptions = await this.attributeOptionRepository.find({
            where: {
                attribute_id: id,
                status: Not(ATTRIBUTE_OPTION_STATUS.DELETED),
            },
            order: {
                display_order: 'ASC',
            },
        });

        const attributeOptionActive = attributeOptions.filter((option) => option.status === ATTRIBUTE_OPTION_STATUS.ACTIVE);
        const attributeOptionInactive = attributeOptions.filter((option) => option.status === ATTRIBUTE_OPTION_STATUS.INACTIVE);

        const attributeResponse = {
            attribute,
            attributeOptionActive,
            attributeOptionInactive,
        };

        return attributeResponse;
    }

    async updateAttribute(tokenData: TokenData, id: number, dto: AttributeUpdateDto) {
        
        const {branch_id, name, description, is_filterable, attribute_options, remove_attribute_options } = dto;
        let attribute_options_update: number[] = [];
        let idOptionDto: number[] = [];

        // Lấy danh sách id attribute_options mà người dùng gửi lên
        attribute_options.forEach((option) => {
            if (option.id) {
                idOptionDto.push(option.id);
            }
        });

        attribute_options_update = [...idOptionDto, ...remove_attribute_options];
        // Kiểm tra thứ tự hiển thị và giá trị duy nhất
        if (attribute_options.length) {
            checkUniqueProperties(attribute_options, ['display_order', 'value'], 'attribute_options');

            const uniqueAttributeOptions = new Set(attribute_options_update);

            if (uniqueAttributeOptions.size != attribute_options_update.length) {
                throw new HttpException(
                    'Danh sách id attribute_options và remove_attribute_options không được trùng nhau',
                    HttpStatus.BAD_REQUEST,
                );
            }
        }

        // Kiểm tra thuộc tính hiện tại và trùng lặp tên thuộc tính trong một lần truy vấn
        const attribute = await this.attributeRepository.findOne({
            where: [
                { id, branch_id, status: Not(ATTRIBUTE_STATUS.DELETED) }, // Kiểm tra tồn tại thuộc tính hiện tại
                { id: Not(id), name, branch_id, status: Not(ATTRIBUTE_STATUS.DELETED) }, // Kiểm tra tên thuộc tính trùng lặp
            ],
        });

        if (!attribute || (attribute.id === id && attribute.status === ATTRIBUTE_STATUS.DELETED)) {
            throw new HttpException('Thuộc tính không tồn tại', HttpStatus.BAD_REQUEST);
        }

        if (attribute.status === ATTRIBUTE_STATUS.INACTIVE) {
            throw new HttpException('Thuộc tính không hoạt động', HttpStatus.BAD_REQUEST);
        }

        if (attribute.name === name && attribute.id !== id) {
            throw new HttpException('Tên thuộc tính này đã tồn tại', HttpStatus.BAD_REQUEST);
        }

        // Kiểm tra xem thuộc tính đang được sử dụng hay không
        const [existingProductAttribute, existingProductVariantAttribute] = await Promise.all([
            this.productAttributeMapRepository.findOneBy({ attribute_option_id: In(remove_attribute_options) }),
            this.productSkuAttributeMapRepository.findOneBy({ attribute_option_id: In(remove_attribute_options) }),
        ]);

        if (existingProductAttribute || existingProductVariantAttribute) {
            throw new HttpException('Thuộc tính đang được sử dụng', HttpStatus.BAD_REQUEST);
        }

        // Kiểm tra và xử lý danh sách giá trị
        const isSelectableType = [ATTRIBUTE_TYPE.SELECT].includes(attribute.type);
        let existingOptions:AttributeOptionEntity[] = [];
        if (isSelectableType) {
            existingOptions = await this.attributeOptionRepository.find({
                where: { attribute_id: id, status: Not(ATTRIBUTE_OPTION_STATUS.DELETED) },
            });

            if (attribute_options_update.length !== existingOptions.length) {
                throw new HttpException('Danh sách giá trị gửi lên chưa đủ', HttpStatus.BAD_REQUEST);
            }

            const optionAttributeIds = new Set(existingOptions.map((option) => option.id));

            const checkArrayIds = attribute_options_update.every((id) => optionAttributeIds.has(id));
            if (!checkArrayIds) {
                throw new HttpException('Danh sách giá trị gửi lên chưa đúng', HttpStatus.BAD_REQUEST);
            }
        }

        // Cập nhật thuộc tính và giá trị
        await this.dataSource.transaction(async (transactionalEntityManager) => {
            let attributeOptionNew:AttributeOptionEntity[] = [];
            if (isSelectableType) {
                if (remove_attribute_options.length) {
                    const attributeOptionRemove = await transactionalEntityManager.find(AttributeOptionEntity, {
                        where: {
                            id: In(remove_attribute_options),
                            status: ATTRIBUTE_OPTION_STATUS.ACTIVE,
                        },
                    });

                    if (attributeOptionRemove.length) {
                        throw new HttpException('Vui lòng Inactive giá trị trước khi xóa', HttpStatus.BAD_REQUEST);
                    }

                    await transactionalEntityManager.update(
                        AttributeOptionEntity,
                        { id: In(remove_attribute_options) },
                        { status: ATTRIBUTE_OPTION_STATUS.DELETED },
                    );
                }

                const attributeOptions = attribute_options.map((option) => {
                    return transactionalEntityManager.create(AttributeOptionEntity, {
                        id: option.id,
                        attribute_id: id,
                        branch_id,
                        value: option.value.toString(),
                        display_order: +option.display_order,
                    });
                });

                await transactionalEntityManager.save(AttributeOptionEntity, attributeOptions);
            }

            // Cập nhật thuộc tính
            attribute.name = name;
            attribute.description = description;
            attribute.is_filterable = is_filterable;
            attribute.normalized_value = StringUtil.generateNormalizedValue(name);
            await transactionalEntityManager.save(AttributeEntity, attribute);
        });

        const attributeNew = await this.attributeRepository.findOne({
            where: {
                id,
            },
        });

        const attributeOptionsNew = await this.attributeOptionRepository.find({
            where: {
                attribute_id: id,
                status: Not(ATTRIBUTE_OPTION_STATUS.DELETED),
            },
            order: {
                display_order: 'ASC',
            },
        });
        const response = {
            attribute: attributeNew,
            attribute_options: attributeOptionsNew,
        }
        return response;
    }

    async deleteAttribute(tokenData: TokenData, id: number) {
        return await this.dataSource.transaction(async (manager) => {
            const attribute = await manager.findOneBy(AttributeEntity, {
                id,
                status: Not(ATTRIBUTE_STATUS.DELETED),
            });
            console.log(attribute)
            if (!attribute) {
                throw new HttpException('Thuộc tính không tồn tại', HttpStatus.BAD_REQUEST);
            }

            if (attribute.status === ATTRIBUTE_STATUS.ACTIVE) {
                throw new HttpException('Thuộc tính phải INACTIVE mới được xoá', HttpStatus.BAD_REQUEST);
            }

            // Kiểm tra đồng thời sự liên kết của attribute với các bảng khác
            const [existingProductAttributeMap, existingProductVariantAttributeMap] = await Promise.all([
                manager.findOneBy(ProductAttributeMapEntity, { attribute_id: id }),
                manager.findOneBy(ProductSkuAttributeMapEntity, { attribute_id: id }),
            ]);

            if (existingProductAttributeMap || existingProductVariantAttributeMap) {
                throw new HttpException('Thuộc tính đang được sử dụng', HttpStatus.BAD_REQUEST);
            }


            // Cập nhật trạng thái thành DELETED
            attribute.status = ATTRIBUTE_STATUS.DELETED;
            await manager.save(AttributeEntity, attribute);

            if (attribute.status === ATTRIBUTE_STATUS.DELETED) {
                const attributeOptions = await manager.find(AttributeOptionEntity, {
                    where: { attribute_id: id, status: Not(ATTRIBUTE_OPTION_STATUS.DELETED) },
                });

                if (attributeOptions) {
                    const updateAttributeOptions = attributeOptions.map((option) => ({
                        ...option,
                        status: ATTRIBUTE_OPTION_STATUS.DELETED,
                    }));

                    await manager.save(AttributeOptionEntity, updateAttributeOptions);
                }
            }

            return true;
        });
    }

    async changeStatusAttribute(tokenData: TokenData, id: number) {
        return await this.dataSource.transaction(async (transactionalEntityManager) => {
            const attribute = await transactionalEntityManager.findOneBy(AttributeEntity, { id, status: Not(ATTRIBUTE_STATUS.DELETED) });

            if (!attribute) {
                throw new HttpException('Thuộc tính không tồn tại', HttpStatus.BAD_REQUEST);
            }

            attribute.status = attribute.status === ATTRIBUTE_STATUS.ACTIVE ? ATTRIBUTE_STATUS.INACTIVE : ATTRIBUTE_STATUS.ACTIVE;

            // Nếu tắt hoạt động thuộc tính thì tất cả các option của thuộc tính đó phải tắt hoạt động
            if (attribute.status === ATTRIBUTE_STATUS.INACTIVE) {
                const attributeOptions = await transactionalEntityManager.find(AttributeOptionEntity, {
                    where: { attribute_id: id, status: Not(ATTRIBUTE_OPTION_STATUS.DELETED) },
                });

                if (attributeOptions) {
                    const updateAttributeOptions = attributeOptions.map((option) => ({
                        ...option,
                        status: ATTRIBUTE_OPTION_STATUS.INACTIVE,
                    }));

                    await transactionalEntityManager.save(AttributeOptionEntity, updateAttributeOptions);
                }
            }

            await transactionalEntityManager.save(AttributeEntity, attribute);

            return null;
        });
    }

    async countByTab(tokenData: TokenData, dto: AttributeCountByTabDto) {
        
        const { type, key_search, branch_id } = dto;
        const queryBuilder = this.attributeRepository
            .createQueryBuilder('attribute')
            .where('attribute.branch_id = :branch_id', { branch_id })
            .andWhere('attribute.status != :deleted', { deleted: ATTRIBUTE_STATUS.DELETED });

        if (type !== -1) {
            queryBuilder.andWhere('attribute.type = :type', { type });
        }

        if (key_search) {
            queryBuilder.andWhere('attribute.name LIKE :key_search', { key_search: `%${key_search}%` });
        }

        const attributes = await queryBuilder.getMany();

        return {
            total_active: attributes.filter((attribute) => attribute.status === ATTRIBUTE_STATUS.ACTIVE).length,
            total_inactive: attributes.filter((attribute) => attribute.status === ATTRIBUTE_STATUS.INACTIVE).length,
        };
    }


    async changeStatusAttributeOption(tokenData: TokenData, id: number, attribute_id: number) {
        const attributeOption = await this.attributeOptionRepository.findOneBy({ id, status: Not(ATTRIBUTE_OPTION_STATUS.DELETED) });

        if (!attributeOption) {
            throw new HttpException('Giá trị của thuộc tính không tồn tại', HttpStatus.BAD_REQUEST);
        }

        const attribute = await this.attributeRepository.findOneBy({ id: attribute_id, status: ATTRIBUTE_STATUS.ACTIVE });

        if (!attribute) {
            throw new HttpException('Thuộc tính đang không hoạt động hoặc không tồn tại', HttpStatus.BAD_REQUEST);
        }

        attributeOption.status =
            attributeOption.status === ATTRIBUTE_OPTION_STATUS.ACTIVE ? ATTRIBUTE_OPTION_STATUS.INACTIVE : ATTRIBUTE_OPTION_STATUS.ACTIVE;

        await this.attributeOptionRepository.save(attributeOption);

        return null;
    }
    async getListActive(): Promise<AttributeCountResponseNew[]>{
        const aAttribute = await this.attributeRepository
        .createQueryBuilder("attr")
        .select(['attr.id AS id', 'attr.name AS name'])
        .where("attr.status = :status", { status: ATTRIBUTE_STATUS.ACTIVE })
        .getRawMany();
        console.log(aAttribute)
        const aId = aAttribute.map(item=>item.id)
        const attributeOptions = await this.attributeOptionRepository.find({
            where: {
                attribute_id: In(aId),
                status: ATTRIBUTE_OPTION_STATUS.ACTIVE,
            },
            order: {
                display_order: 'ASC',
            },
        });
        const optionMap = new Map<number, typeof attributeOptions>();
        for (const option of attributeOptions) {
            if (!optionMap.has(option.attribute_id)) {
                optionMap.set(option.attribute_id, []);
            }
            optionMap.get(option.attribute_id)!.push(option);
        }

        return aAttribute.map(item=>{
            return new AttributeCountResponseNew(
                {...item, attribute_options: optionMap.get(item.id) || []}
            )
        })

    }
}
