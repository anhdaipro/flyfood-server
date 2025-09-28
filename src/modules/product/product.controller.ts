import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AttributeEntity } from '../../database/entities/attribute.entity';
import { CategoryEntity } from '../../database/entities/category.entity';
import { ProductEntity } from '../../database/entities/product.entity';
import { ChangeStatusProductDto } from './dto/change-status-product.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { CountTabDTO, GetProductsDto } from './dto/list-products.dto';
import { ModifyListProductGiftDto } from './dto/product-gift.dto';
import { ChangeSortDto, UpdateProductDto, UpdateProductSkuDefaultDto } from './dto/update-product.dto';
import { ProductGiftService } from './product-gift.service';
import { ProductService } from './product.service';
import { GetListProductResponse, ProductComboResponse } from './response/get-list.response';
import { ATTRIBUTE_TYPE } from '@common/constant/attribute';
import { AttributeOptionEntity } from '@database/entities/attribute_option.entity';
import { ProductSkuEntity } from '@database/entities/product_sku.entity';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { TokenData } from '@common/interfaces/auth.interfare';
import { CurrentUser, Public } from '@common/decorators';
import { BaseResponse } from '@common/dto';

interface IProductDetailAttributeMap {
    id: number;
    name: string;
    type: ATTRIBUTE_TYPE;
    is_filterable: number;
    description: string;
    attribute_options: Array<AttributeOptionEntity>;
    value: string;
}

interface IProductSkuAttributeMap {
    id: number;
    product_id: number;
    sku: string;
    price: number;
    images: string;
    status: number;
    is_default: number;
    attributes: Array<{
        id: number;
        name: string;
        type: ATTRIBUTE_TYPE;
        is_filterable: number;
        description: string;
        attribute_option: AttributeOptionEntity;
    }>;
}

interface ExtendedProductEntity extends ProductEntity {
    category: CategoryEntity;
    attributes: Array<IProductDetailAttributeMap>;
    skus: ProductSkuEntity;
    product_type: number;
    source_type: number;
    product_combo: ProductComboResponse[];
    course_id: string;
    images_web: string[];
    course_setup: string;
    reference_product_id: string;
    price_original: number;
}

@ApiBearerAuth()
@ApiTags('Product')
@Controller('product')
export class ProductController {
    constructor(private readonly productService: ProductService, private readonly productGiftService: ProductGiftService) { }

    @ApiSwaggerGenerate('Tạo mới sản phẩm', 'https://jira.overate-vntech.com/browse/CRM-10', ProductEntity)
    @Post('create')
    async createProduct(@Body() body: CreateProductDto, @CurrentUser() user: TokenData) {
        return this.productService.createProduct(body, user);
    }

    @ApiSwaggerGenerate('Cập nhật trạng thái sản phẩm', 'https://jira.overate-vntech.com/browse/CRM-10', ProductEntity)
    @Post(':id/change-status')
    async changeStatus(@Param('id', ParseIntPipe) id: number, @Body() body: ChangeStatusProductDto) {
        return this.productService.changeStatus(id, body);
    }

    @ApiSwaggerGenerate('Xóa sản phẩm', 'https://jira.overate-vntech.com/browse/CRM-10', BaseResponse)
    @Post(':id/delete')
    async deleteProduct(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: TokenData) {
        return this.productService.deleteProduct(id, user);
    }

    @Public()
    @ApiSwaggerGenerate('Lấy chi tiết sản phẩm', 'https://jira.overate-vntech.com/browse/CRM-10')
    @Get(':id/detail')
    async getProductDetail(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: TokenData) {
        return await this.productService.getProduct(id, user);
    }

    @Public()
    @ApiSwaggerGenerate('Lấy danh sách sản phẩm', 'https://jira.overate-vntech.com/browse/CRM-10', GetListProductResponse)
    @Get('')
    async getListProducts(@Query() query: GetProductsDto) {
        return this.productService.getListProducts(query);
    }

    @ApiSwaggerGenerate('Cập nhật sản phẩm', 'https://jira.overate-vntech.com/browse/CRM-10', ProductEntity)
    @Post(':id/update')
    async updateProduct(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateProductDto, @CurrentUser() user: TokenData) {
        return this.productService.updateProduct(id, body, user);
    }

    @ApiSwaggerGenerate('Chỉnh sửa biển thể sản phẩm mặc định', 'Chưa có task', ProductSkuEntity)
    @Post(':id/update-default-sku')
    async updateDefaultSku(
        @CurrentUser() user: TokenData,
        @Param('id', ParseIntPipe) id: number,
        @Body() body: UpdateProductSkuDefaultDto,
    ) {
        return this.productService.updateDefaultSku(user, id, body);
    }

    @ApiSwaggerGenerate('Thêm sản phẩm quà tặng', 'Chưa có task', BaseResponse)
    @Post('gift/add')
    async addProductGift(@CurrentUser() token: TokenData, @Body() body: ModifyListProductGiftDto) {
        return await this.productGiftService.addProductGift(token, body);
    }

    @ApiSwaggerGenerate('Xóa nhiều sản phẩm ra khỏi giỏ quà tặng', 'Chưa có task', BaseResponse)
    @Post('gift/remove')
    async changeStatusProductGifts(@CurrentUser() token: TokenData, @Body() body: ModifyListProductGiftDto) {
        return await this.productGiftService.removeProductGifts(token, body)
    }

    @ApiSwaggerGenerate('Xóa 1 sản phẩm ra khỏi giỏ quà tặng', 'Chưa có task', BaseResponse)
    @Post('gift/:id/remove')
    async changeStatusProductGift(@CurrentUser() token: TokenData, @Param('id', ParseIntPipe) id: number) {
        return await this.productGiftService.removeProductGift(token, id)
    }
}
