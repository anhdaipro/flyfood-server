import { Injectable, BadRequestException } from '@nestjs/common';
import { NotificationService } from '@modules/notifications/notification.service';
import { OrderItemsExternal } from '@common/interfaces/order.interface';

import { Order } from '@database/entities/order.entity';

import { ExternalProductMappingRepository } from '@database/repositories/external_product_mapping.reposity';
import { InventoryRepository } from '@database/repositories/inventory.reposity';
import { PRODUCT_TYPE } from '@common/constant/product.enum';
import { ProductSkuRecipeRepository } from '@database/repositories/product_sku_recipe.reposity';
import { ProductSkuInventoryType, ProductSkuInventoryWarehouseType } from '@common/interfaces/inventory.interface';
import { ProductRepository } from '@database/repositories/product.reposity';
import { MaterialsConversionEntity } from '@database/entities/materials_conversion.entity';
import { MaterialsConversionRepository } from '@database/repositories/materials_conversion.reposity';
import { UnitRepository } from '@database/repositories/unit.reposity';
import { FindOptionsWhere } from 'typeorm';
import { WhereClause } from 'typeorm/query-builder/WhereClause';

@Injectable()
export class InventoryService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly notificationService: NotificationService,
    private readonly externalProductReposity:ExternalProductMappingRepository,
    private readonly inventoryRepository: InventoryRepository,
    private readonly productSkuReceiveRepository: ProductSkuRecipeRepository,
    private readonly materialConversionRepository: MaterialsConversionRepository,
    private readonly unitRepository: UnitRepository
  ) {}

    async checkStockForOrder(data: OrderItemsExternal): Promise<boolean> {
        const missingItems: ProductSkuInventoryType[] = [];

        const {items, source, warehouse_id}= data
        const aSkuFinishedExternalId = items.map(item => item.sku_id);
        // map sku ngoài, sku hệ thống, product hệ thống
        const aSkuMap = await this.externalProductReposity.findArrIdSkuInternal(aSkuFinishedExternalId, source);
        let aSkuFinishedInternalId:number[] = []
        const aProductFinishedInternalId:number[] = [];
        const mapExternalToInternal = new Map<string, {product_sku_id: number, product_id: number}>();
        aSkuMap.forEach(sku => {
            const {product_sku_id, product_id} = sku
            mapExternalToInternal.set(sku.external_product_id, {product_sku_id, product_id});
            aSkuFinishedInternalId.push(sku.product_sku_id);
            aProductFinishedInternalId.push(sku.product_id);
        });
        //tồn kho sku hệ thống
        const aInventorySkuFinished = await this.getInventorySkuFinished(warehouse_id,aSkuFinishedInternalId);
        const mapInventorySkuFinished = new Map<number, {quantity: number, unit_id: number}>();
        aInventorySkuFinished.forEach(element => {
            mapInventorySkuFinished.set(element.product_sku_id, {quantity: element.quantity, unit_id: element.unit_id});
        })
        let sufficient = true;
        //lấy danh sách thành phẩm, unit_base
        const aUnitBase = await this.productRepository.getUnitBase(aProductFinishedInternalId);
        const mapUnitBaseProduct = new Map<number, number>();
        aUnitBase.forEach(element => {
            mapUnitBaseProduct.set(element.id, element.base_unit_id);
        });
        
        for (const item of data.items) {
            const skuInternal = mapExternalToInternal.get(item.sku_id);
            if(!skuInternal) throw new BadRequestException(`No mapping found for item_id: ${item.sku_id}, source: ${source}`);
            const quantity_needed = item.quantity;
            const inventorySku = mapInventorySkuFinished.get(skuInternal.product_sku_id);
            const base_unit_id = mapUnitBaseProduct.get(skuInternal.product_id) || 0;
            if(!inventorySku){
                sufficient = false
                missingItems.push({
                    product_sku_id: skuInternal.product_sku_id,
                    product_id: skuInternal.product_id,
                    quantity: quantity_needed,
                    unit_id: base_unit_id
                });
                continue;
            }
            const quantity_available = inventorySku.quantity;
            if (quantity_available < quantity_needed) {
                sufficient = false
                missingItems.push({
                    product_sku_id: skuInternal.product_sku_id,
                    product_id: skuInternal.product_id,
                    quantity: quantity_needed - quantity_available,
                    unit_id: base_unit_id
                });
            }
            
        }
        if (!sufficient) {
            return await this.checkInventorySkuIngredients(missingItems, warehouse_id);
        }
        return true;
    }
    async checkInventorySkuIngredients(missingItems: ProductSkuInventoryType[], warehouse_id:number) {
        if (missingItems.length === 0) return true;
        const aSkuId:number[] = []
        missingItems.forEach(item => {
            aSkuId.push(item.product_sku_id);
        })
        
        //công thức sku thành phẩm
        const aSkuRecipe = await this.productSkuReceiveRepository.getRecipesByProductSkuIds(aSkuId);
        const aIngredientId:number[] = []
        const aSkuIngredientId:number[] = []
        const conversionsToFind = aSkuRecipe.map(recipe => {
            const ingredient_sku_id = recipe.ingredient_sku_id;
            const unit_id = recipe.unit_id;
            const base_unit_id = mapUnitBaseProduct.get(ingredient_sku_id) || 0;
            aSkuIngredientId.push(ingredient_sku_id);
            aIngredientId.push(recipe.ingredient_id);
            return { product_id: recipe.ingredient_id, from_unit_id: unit_id, to_unit_id: base_unit_id };
        });
        //map nguyên liệu, unit_base
        const mapUnitBaseProduct = new Map<number, number>();
        const aUnitBase = await this.productRepository.getUnitBase(aIngredientId);
        
        aUnitBase.forEach(element => {
            mapUnitBaseProduct.set(element.id, element.base_unit_id);
        });
        
        // Tạo điều kiện OR cho tất cả
        const whereConditions: FindOptionsWhere<MaterialsConversionEntity>[] = []
        if(conversionsToFind.length > 0){
            whereConditions.push(...conversionsToFind)
        }
        // lấy quy đổi vật tư
        const allConversions = await this.materialConversionRepository
        .createQueryBuilder('mc')
        .where(whereConditions)
        .getMany();

        // Sau đó map về theo key để truy xuất nhanh
        const conversionMap = new Map<string, MaterialsConversionEntity>();
        allConversions.forEach(c => {
            conversionMap.set(`${c.product_id}_${c.from_unit_id}_${c.to_unit_id}`, c);
        });
        //tồn kho nguyên liệu
        const aInventorySkuIngredients = await this.getInventorySkuIngredients(warehouse_id,aSkuIngredientId);
        const missingIngredients: ProductSkuInventoryType[] = [];
        let sufficient = true
        for (const recipe of aSkuRecipe) {
            const ingredient_id = recipe.ingredient_sku_id;
            const unit_id = recipe.unit_id;
            let quantity_needed = recipe.quantity;
            const base_unit_id = mapUnitBaseProduct.get(ingredient_id) || 0;
            const key = `${ingredient_id}_${unit_id}_${base_unit_id}`;
            const mMaterialConversion = conversionMap.get(key) || null;
            // tiếp tục xử lý quantity_needed...
            if (mMaterialConversion) {
                quantity_needed *= mMaterialConversion.factor;
            }
            const quantity_available = aInventorySkuIngredients.find(inv => inv.product_sku_id === recipe.ingredient_sku_id)?.quantity || 0;
            if (quantity_available < quantity_needed) {
                sufficient =false
                missingIngredients.push({
                    product_sku_id: recipe.ingredient_sku_id,
                    product_id: ingredient_id,
                    quantity: quantity_needed - quantity_available,
                    unit_id: base_unit_id
                });
            }
        }
        if(sufficient) {
            return true
        }
        // const aUnit = await this.unitRepository.getUnitBase(aUnitId)
        
        const itemsList = missingIngredients
            .map(item => `Ingredient ID ${item.product_sku_id}: ${item.quantity}`)
            .join(', ');
        await this.notificationService.createForAdmins(
            'INVENTORY',
            `Lên đơn mua hàng cho các nguyên liệu thiếu: ${itemsList}.`,
        );
        return false
    }

    async getInventorySkuIngredients(warehouse_id: number, aSkuId: number[]): Promise<ProductSkuInventoryWarehouseType[]> {
        const aInventorySkuIngredients = await this.inventoryRepository
            .createQueryBuilder('inv')
            .select('inv.warehouse_id', 'warehouse_id')
            .addSelect('inv.product_sku_id', 'product_sku_id')
            .addSelect('SUM(inv.quantity)', 'quantity')
            .groupBy('inv.warehouse_id, inv.product_sku_id')
            .where('inv.product_type = :type', { type: PRODUCT_TYPE.INGREDIENT  })
            .andWhere('inv.warehouse_id = :warehouse_id', { warehouse_id  })
            .addSelect('inv.unit_id', 'unit_id')
            .andWhere('inv.product_sku_id IN (:...aSkuId)', { aSkuId })
            .getRawMany();
        return aInventorySkuIngredients
    }

    async getInventorySkuFinished(warehouse_id: number, aSkuId: number[]): Promise<ProductSkuInventoryWarehouseType[]> {
        if(aSkuId.length === 0) {
            return []
        }
        const aInventorySkuFinished = await this.inventoryRepository
            .createQueryBuilder('inv')
            .select('inv.warehouse_id', 'warehouse_id')
            .addSelect('inv.product_sku_id', 'product_sku_id')
            .addSelect('SUM(inv.quantity)', 'quantity')
            .addSelect('inv.unit_id', 'unit_id')
            .groupBy('inv.warehouse_id, inv.product_sku_id')
            .where('inv.product_type = :type', { type: PRODUCT_TYPE.FINISHED  })
            .andWhere('inv.warehouse_id = :warehouse_id', { warehouse_id  })
            .andWhere('inv.product_sku_id IN (:...aSkuId)', { aSkuId })
            .getRawMany();
        return aInventorySkuFinished
    }
    async getSkuId(sku_id: string, source: string): Promise<number> {
    const mapping = await this.externalProductReposity.findByExternalId(sku_id, source);
    if (!mapping) {
        throw new BadRequestException(`No mapping found for item_id: ${sku_id}, source: ${source}`);
    }
        return mapping.product_sku_id;
    }

   
    async updateIngredientQuantity(ingredientId: number, delta: number, locationId?: number): Promise<void> {
        if (locationId) {
            return 
        }
    }
    async updateStockForCompletedOrder(order: Order): Promise<void> {
       return
    }
}