import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ModifyListProductGiftDto } from "./dto/product-gift.dto";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, In } from "typeorm";
import { ProductRepository } from "@database/repositories/product.reposity";
import { ProductSkuRepository } from "@database/repositories/product_sku.reposity";
import { TokenData } from "@common/interfaces/auth.interfare";
import { ProductSkuEntity } from "@database/entities/product_sku.entity";
import { BOOLEAN } from "@common/constant";

@Injectable()
export class ProductGiftService {
    constructor(
        private readonly productRepository: ProductRepository,
        private readonly productSkuRepository: ProductSkuRepository,

        @InjectDataSource()
        private readonly dataSource: DataSource,

    ) { }


    async addProductGift(token: TokenData, body: ModifyListProductGiftDto) {
        const { products } = body;

        const aProductSkuId = products.map(item => ({ id: item.product_sku_id, product_id: item.product_id }));
        const productSkus = await this.productSkuRepository.find({
            where: products.map(item => ({ id: item.product_sku_id, product_id: item.product_id }))
        });

        if(productSkus.length !== products.length) throw new HttpException("Sản phẩm khóa hoặc biến thể khóa không tìm thấy", HttpStatus.BAD_REQUEST);

        return await this.dataSource.transaction(async (manager) => {
            await manager.createQueryBuilder().update(ProductSkuEntity).set({is_gift: BOOLEAN.TRUE}).where({ id: In(productSkus.map(item => item.id)) }).execute();
        })
    }

    async removeProductGifts(token: TokenData, body: ModifyListProductGiftDto) {
        const { products } = body;
        const productSkus = await this.productSkuRepository.find({
            where: products.map(item => ({ id: item.product_sku_id, product_id: item.product_id }))
        });

        if(productSkus.length !== products.length) throw new HttpException("Sản phẩm khóa hoặc biến thể khóa không tìm thấy", HttpStatus.BAD_REQUEST);

        return await this.dataSource.transaction(async (manager) => {
            await manager.createQueryBuilder().update(ProductSkuEntity).set({is_gift: BOOLEAN.FALSE}).where({ id: In(productSkus.map(item => item.id)) }).execute();
        })
    }

    async removeProductGift(token: TokenData, productId: number) {
        // Hiện 1 SP chỉ có 1 và 1 biến thể nên truyền id productId lên
        await this.productSkuRepository.update({ product_id: productId, is_default: 1 }, { is_gift: BOOLEAN.FALSE });
    }

}