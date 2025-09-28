import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Not } from 'typeorm';
import { CreateCategoryDto, CreateSimpleCategoryDTO } from './dto/base-category.dto';
import { CountTabResponseDTO, GetCategoriesQueryDto, PaginationCategoryDTO } from './dto/category-pagination.dto';
import { CategoryTreeResponse } from './response/category-tree.response';
import { CategoryActiveResponse, CategoryBaseResponse, CategorySearchResponse, ListCategoryTableResponse } from './response/category.response';
import { UpdateSortCategoryDto } from './dto/modify-category.dto';
import { CategoryRepository } from '@database/repositories/category.reposity';
import { ProductRepository } from '@database/repositories/product.reposity';
import { AttributeRepository } from '@database/repositories/attribute.reposity';
import { ProductComboMapRepository } from '@database/repositories/product_combo_map.reposity';
import { TokenData } from '@common/interfaces/auth.interfare';
import { CategoryEntity } from '@database/entities/category.entity';
import { CATEGORY_STATUS } from '@common/constant/category';
import { StringUtil } from '@common/utils/string.util';
import { PRODUCT_STATUS } from '@common/constant/product';

@Injectable()
export class CategoriesService {
    // private ttlOrderService: OrderServiceClient;
    // private ttlInventoryService: InventoryServiceClient;
    // private ttlProductMapService: ProductMapServiceClient;
    constructor(
        // @Inject(ORDER_SERVICE_NAME)
        // private readonly ttlOrderServiceClient: ClientGrpc,

        // @Inject(INVENTORY_SERVICE_NAME)
        // private readonly ttlInventoryServiceClient: ClientGrpc,

        // @Inject(PRODUCT_MAP_SERVICE_NAME)
        // private readonly ttlProductMapServiceClient: ClientGrpc,

        @InjectDataSource() private readonly dataSource: DataSource,
        private readonly categoryRepository: CategoryRepository,
        private readonly productRepository: ProductRepository,
        private readonly attributeRepository: AttributeRepository,
        private readonly productComboMapRepository: ProductComboMapRepository
    ) { }


    async create(body: CreateCategoryDto, user: TokenData): Promise<CategoryEntity> {
        
        let newCategory = this.categoryRepository.create(body);
        newCategory.status = CATEGORY_STATUS.ACTIVE;

        newCategory.normalized_value = StringUtil.generateNormalizedValue(newCategory.name, newCategory.code);
        await this.categoryRepository.checkParentExists(newCategory, body.parent_id);

        await this.categoryRepository.checkCodeAndNameExists(body.code, body.name, body.branch_id);


        const result = await this.dataSource.transaction(async (manager) => {
            const categoryRepository = manager.getRepository(CategoryEntity);
            const savedCategory = await categoryRepository.save(newCategory);
            return savedCategory;
        });

        return result;
    }

    async updateCategory(id: number, body: CreateCategoryDto, user: TokenData): Promise<CategoryEntity> {
        if (id == body.parent_id) {
            throw new HttpException('Không thể chọn danh mục cha là chính nó', HttpStatus.BAD_REQUEST);
        }

        let category = await this.categoryRepository.findOne({
            where: { id, status: Not(CATEGORY_STATUS.DELETED) },
        });

        if (!category) {
            throw new HttpException(`Danh mục không tồn tại`, HttpStatus.BAD_REQUEST);
        }

        if (category.status == CATEGORY_STATUS.INACTIVE) {
            throw new HttpException(`Không thể cập nhật danh mục trạng thái không hoạt động`, HttpStatus.BAD_REQUEST);
        }

        await this.categoryRepository.checkCodeAndNameExists(body.code, body.name, body.branch_id, id);

        category.code = body?.code;
        category.name = body?.name;
        category.parent_id = body?.parent_id || 0;
        category.description = body?.description || '';

        // Update the category
        category.normalized_value = StringUtil.generateNormalizedValue(category.name, category.code);
        await this.categoryRepository.checkParentExists(category, body.parent_id);


        const result = await this.dataSource.transaction(async (manager: EntityManager) => {
            const categoryRepository = manager.getRepository(CategoryEntity);
            await categoryRepository.save(category);
            return category;
        });

        return result;
    }

    async updateSortCategory(user: TokenData, queries: UpdateSortCategoryDto) {
        const { sort_items } = queries;
        const categoryIds: number[] = sort_items.map(item => item.id);

        // Kiểm tra trùng `sort_index` trực tiếp khi duyệt
        const sortIndexSet = new Set();
        for (const { position } of sort_items) {
            if (!sortIndexSet.add(position)) {
                throw new HttpException(`Vị trí ${position} bị trùng`, HttpStatus.BAD_REQUEST);
            }
        }

        const categories = await this.categoryRepository.findBy({ id: In(categoryIds) });

        if (categories.length !== categoryIds.length) {
            throw new HttpException('Danh mục không tồn tại', HttpStatus.NOT_FOUND);
        }

        await this.categoryRepository.save(categories);

    }

    async changeStatus(id: number, newStatus: number, user: TokenData) {
        // Kiểm tra nếu chuyển trạng thái là giữa active và inactive
        // if (![CATEGORY_STATUS.ACTIVE, CATEGORY_STATUS.INACTIVE].includes(newStatus)) {
        //   throw new HttpException('Chỉ cho phép chuyển trạng thái giữa active và inactive.', HttpStatus.BAD_REQUEST);
        // }

        const category = await this.categoryRepository.findOneBy({
            id: id,
            status: Not(CATEGORY_STATUS.DELETED),
        }); // Phương thức để tìm danh mục dựa trên ID
        if (!category) {
            throw new HttpException('Danh mục không tồn tại', HttpStatus.BAD_REQUEST);
        }

        if (category.status == newStatus) {
            return true;
        }


        const result = await this.dataSource.transaction(async (manager) => {
            const categoryRepository = new CategoryRepository(this.dataSource, manager);

            // Nếu chuyển trạng thái thành inactive, cần kiểm tra danh mục cha
            if (newStatus === CATEGORY_STATUS.INACTIVE) {
                // Cần chuyển tất cả danh mục con thành inactive
                await categoryRepository.changeStatusOfChildCategories(category.id, CATEGORY_STATUS.INACTIVE, categoryRepository);
            } else if (newStatus === CATEGORY_STATUS.ACTIVE) {
                if (category.parent_id) {
                    // Nếu đang chuyển trạng thái thành active, cần kiểm tra nếu danh mục cha là active
                    const parentCategory = await categoryRepository.findOne({
                        where: { id: category.parent_id, status: CATEGORY_STATUS.ACTIVE },
                    });

                    if (!parentCategory) {
                        throw new HttpException(
                            'Danh mục cha phải ở trạng thái HOẠT ĐỘNG để chuyển danh mục con thành HOẠT ĐỘNG.',
                            HttpStatus.BAD_REQUEST,
                        );
                    }
                }

                category.status = newStatus;
                await categoryRepository.save(category);
            }

            return true;
        });

        return result;
    }

    async deleteCategory(id: number, user: TokenData): Promise<void> {
        // 1. Check if the category exists
        // 2. Check if the category is inactive
        // 3. Check if there are any products associated with this category
        // 4. Execute both counts in parallel using Promise.all
        // 5. Mark the category as deleted
        const category = await this.categoryRepository.findOne({
            where: { id: id,  status: Not(CATEGORY_STATUS.DELETED) },
        });

        if (!category) {
            throw new HttpException('Không tìm thấy danh mục', HttpStatus.BAD_REQUEST);
        }

        if (category.status != CATEGORY_STATUS.INACTIVE) {
            throw new HttpException('Danh mục phải không hoạt động để xóa', HttpStatus.BAD_REQUEST);
        }

        const [productCount, childCount] = await Promise.all([
            this.productRepository.count({
                where: { category_id: id, status: Not(PRODUCT_STATUS.DELETED) },
            }),
            this.countChildCategories(id),
        ]);

        if (productCount > 0) {
            throw new HttpException('Không thể xóa danh mục có sản phẩm liên quan', HttpStatus.BAD_REQUEST);
        }

        if (childCount > 0) {
            throw new HttpException('Không thể xóa danh mục có danh mục con', HttpStatus.BAD_REQUEST);
        }
        category.status = CATEGORY_STATUS.DELETED;

        await this.categoryRepository.save(category);
    }

    // Helper function to count child categories
    private async countChildCategories(parentId: number): Promise<number> {
        const count = await this.categoryRepository.count({
            where: { parent_id: parentId },
        });
        return count;
    }

    async getCategoriesTable(
        query: PaginationCategoryDTO,
        user: TokenData,
    ): Promise<{
        list: ListCategoryTableResponse[];
        total_record: number;
        limit: number;
    }> {
        const { key_search, status, page, limit } = query;
        const COMPANY_ID_DEFAULT_TTL = 2000;
        const skip = (page - 1) * limit;

        const qb = this.categoryRepository
            .createQueryBuilder('c')
            .where('c.company_id = :company_id', { company_id: COMPANY_ID_DEFAULT_TTL });

        if (status && status >= 0) {
            qb.andWhere('c.status = :status', { status })
        } else {
            qb.andWhere('c.status IN (:...statuses)', { statuses: [CATEGORY_STATUS.ACTIVE, CATEGORY_STATUS.INACTIVE] })
        }

        if (key_search) {
            qb.andWhere('c.normalized_value LIKE :key_search', { key_search: `%${StringUtil.normalizedString(key_search)}%` })
        }

        const [result, total_record] = await Promise.all([
            qb.orderBy('c.sort_order', 'ASC').offset(skip).limit(limit).getMany(),
            qb.getCount(),
        ])

        if (result.length == 0) {
            return {
                list: [],
                limit: limit,
                total_record: total_record,
            };
        }

        // Số lượng thuộc tính được map với danh mục từ category_attribute_map
        
        const categoriesId = result
        .map(el => el.parent_id)
        .filter(Boolean); // chỉ lấy những parent_id tồn tại
        const parentCategories = await this.categoryRepository.findBy({id: In(categoriesId)});
        const parentMap = new Map(parentCategories.map(c => [c.id, c.name]));
        // Gán parent_name
        console.log('parentMap', parentMap);
        
        const categoriesWithAttributesNew = result.map(category => {
            return new ListCategoryTableResponse({...category});
        });
        return {
            list: categoriesWithAttributesNew,
            limit: limit,
            total_record: total_record || 0,
        };
    }

    private buildCategoryTree(categories: CategoryEntity[]): CategoryTreeResponse[] {
        const categoryMap = new Map<number, CategoryTreeResponse>();

        // Initialize the map with all categories
        categories.forEach((category) => {
            const catagory_tree = Object.assign(category,{children: []});
            categoryMap.set(category.id, new CategoryTreeResponse(catagory_tree));
        });

        const tree: CategoryTreeResponse[] = [];

        // Build the tree structure
        categories.forEach((category) => {
            if(category.parent_id){
                const parent = categoryMap.get(category.parent_id)!;
                if (parent) {
                    parent.children.push(categoryMap.get(category.id)!);
                }
            }else{
                tree.push(categoryMap.get(category.id)!);
            }
        });

        return tree;
    }

    async getCategoriesTree(status: number, user: TokenData): Promise<any> {
        // check status if
        if (status && ![CATEGORY_STATUS.ACTIVE, CATEGORY_STATUS.INACTIVE].includes(status)) {
            throw new HttpException('Trạng thái không hợp lệ', HttpStatus.BAD_REQUEST);
        }

        const categories = await this.categoryRepository.find({
            where: { status: status >= 0 ? status : In([CATEGORY_STATUS.ACTIVE, CATEGORY_STATUS.INACTIVE]) },
        });

        const categoryTree = this.buildCategoryTree(categories);

        return categoryTree;
    }

    async countTab(
        user: TokenData,
        query: CountTabResponseDTO,
    ): Promise<{
        total_active: number;
        total_inactive: number;
        total_deleted: number;
    }> {
        const { key_search } = query;

        const queryBuilder = this.categoryRepository
            .createQueryBuilder('category')
            .select('category.status as status, COUNT(category.id) AS count') // Select status and count of categories
            .where('category.status IN (:...statuses)', { statuses: [CATEGORY_STATUS.ACTIVE, CATEGORY_STATUS.INACTIVE] }) // Filter for only Active and Inactive statuses
            .groupBy('category.status'); // Group by status

        if (key_search) {
            queryBuilder.andWhere('category.normalized_value LIKE :normalized_value', {
                normalized_value: `%${StringUtil.normalizedString(key_search)}%`,
            }); // Filter for normalized_value
        }

        const result = await queryBuilder.getRawMany<{ status: number; count: number }>(); // Use getRawMany to get results without mapping to entity
        const mapCount = new Map<number, number>();
        for (const item of result) {
            mapCount.set(item.status, item.count*1);
        }
        return {
            total_active: mapCount.get(CATEGORY_STATUS.ACTIVE) || 0,
            total_inactive: mapCount.get(CATEGORY_STATUS.INACTIVE) || 0,
            total_deleted: mapCount.get(CATEGORY_STATUS.DELETED) || 0,
        };
    }

    async detail(
        id: number,
        user: TokenData,
    ): Promise<{
        category: CategoryEntity;
        parentCategory: CategoryEntity | null;
    }> {
        const category = await this.categoryRepository.findOne({
            where: { id },
        });

        if (!category) {
            throw new HttpException('Không tìm thấy danh mục', HttpStatus.BAD_REQUEST);
        }


        let parentCategory: CategoryEntity | null = null;
        if (category.parent_id) {
            parentCategory = await this.categoryRepository.findOne({
                where: { id: category.parent_id},
            });
        }
        return {
            category,
            parentCategory: parentCategory,
        };
    }

    async createOrUpdateCategory(createCategoryDto: CreateSimpleCategoryDTO, user: TokenData) {
        const { id, code, name, parent_id, description } = createCategoryDto;
        let newCategory = this.categoryRepository.create({
            id,
            code,
            name,
            parent_id,
            description,
            status: CATEGORY_STATUS.ACTIVE,
            normalized_value: StringUtil.generateNormalizedValue(name, code),
        });

        await this.categoryRepository.checkParentExists(newCategory, parent_id);

        const existingCategory = await this.categoryRepository.findOne({
            where: {
                status: Not(CATEGORY_STATUS.DELETED),
                name: name,
                id: id > 0 ? Not(id) : undefined,
            },
        });

        if (existingCategory) {
            throw new HttpException('Tên danh mục đã tồn tại', HttpStatus.BAD_REQUEST);
        }

        const category = await this.categoryRepository.save(newCategory);

        return category;
    }

    async getProductsByCategory(user: TokenData, query: GetCategoriesQueryDto): Promise<{ limit: number, total_record: number, list: CategoryBaseResponse[] }> {
        const {
            status = 1,
            category_id,
            is_combo,
            is_gift,
            key_search,
            page = 1,
            limit = 20
        } = query;

        const skip = (page - 1) * limit;
        const keySearch = key_search ? StringUtil.normalizedString(key_search) : '';

        // 1. Get categories query
        let categoryQuery = this.categoryRepository
            .createQueryBuilder('c')

        if (status && status > -1) {
            categoryQuery.andWhere('c.status = :status', { status });
        }

        if (category_id && category_id > 0) {
            categoryQuery.andWhere('c.id = :categoryId', { categoryId: category_id });
        }

        const categories = await categoryQuery
                .orderBy('c.sort_order', 'ASC')
                .skip(skip)
                .take(limit)
                .getMany();


        if (categories.length === 0) {
            return {
                limit: limit,
                total_record: 0,
                list: []
            };
        }

        // Build optimized product query with proper indexing
        let productQuery = this.productRepository
            .createQueryBuilder('p')
            .leftJoin('product_skus', 'ps', 'ps.product_id = p.id')
            .select([
                'p.id AS id',
                'p.category_id AS category_id',
                'p.company_id AS company_id',
                'p.status AS status',
                'p.name AS name',
                'p.images AS images',
                'p.images_mobile AS images_mobile',
                'p.price_min AS price_min',
                'p.is_combo AS is_combo',
                'ps.discount_amount AS discount_amount',
                'ps.discount_percent AS discount_percent',
                'ps.total_amount AS total_amount',
                'ps.price AS price',
                'ps.is_gift AS is_gift',
                // Use subquery only when needed
                ...(is_combo === 1 ? ['(SELECT JSON_ARRAYAGG(id) FROM product_skus WHERE product_id = p.id) AS product_sku_ids'] : [])
            ]);


        // Status filter with index
        if (status && status > -1) {
            productQuery.andWhere('p.status = :status', { status });
        }

        // Combo filter
        if (is_combo && is_combo > -1) {
            productQuery.andWhere('p.is_combo = :isCombo', { isCombo: is_combo });
        }

        // Search optimization - use index on normalized_value
        if (key_search) {
            productQuery.andWhere('p.normalized_value LIKE :search', { search: `%${keySearch}%` });
        }

        // Gift filter
        if (is_gift != -1) {
            productQuery.andWhere('ps.is_gift = :is_gift', { is_gift });
        }

        return {
            limit: +limit,
            total_record: +categories.length,
            list: categories.map(category => new CategoryBaseResponse(category))
        };
    }

    // Optimized combo details fetching
    private async getComboDetails(comboProductIds: number[]) {
        const productComboMaps = await this.productComboMapRepository.find({
            where: { product_id: In(comboProductIds) },
            select: ['id', 'product_id', 'product_skus_id', 'quantity']
        });

        if (productComboMaps.length === 0) return {};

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

        return comboDetails.reduce((acc, item) => {
            const productId = item.product_id;
            if (!acc[productId]) acc[productId] = [];
            acc[productId].push(item);
            return acc;
        }, {});
    }

    // Optimized best selling sort
    private sortBestSellingOptimized(products: any[], bestSellingIds: number[]) {
        const indexMap = new Map(bestSellingIds.map((id, index) => [id, index]));

        return products.sort((a, b) => {
            const indexA = indexMap.get(a.id);
            const indexB = indexMap.get(b.id);
            return (indexA ?? Infinity) - (indexB ?? Infinity);
        });
    }

    private safeJsonParse(jsonString: string, defaultValue: any = null) {
        try {
            return jsonString ? JSON.parse(jsonString) : defaultValue;
        } catch {
            return defaultValue;
        }
    }
    async getCategoryActive(): Promise<CategoryActiveResponse[]>{
        const categories = await this.categoryRepository.find(
            {
                where : {status: CATEGORY_STATUS.ACTIVE},
                select:['id', 'name']
            },

        )
        return categories.map(item=>
            new CategoryActiveResponse(item)
        )
    }
    async getCategorySearch(key_search:string){
        const qb = this.categoryRepository.createQueryBuilder('c')
        qb.select(['c.id', 'c.name']);
        if (key_search) {
            qb.andWhere('c.normalized_value LIKE :key_search', { key_search: `%${StringUtil.normalizedString(key_search)}%` })
        }
         const result = await qb.orderBy('c.sort_order', 'ASC').offset(0).limit(10).getMany()
            console.log(result)
        return result.map(item=>
            new CategorySearchResponse({
                id:item.id,
                value:`${item.code} - ${item.name}`,
                label:item.name
            })
        )
    }
}

