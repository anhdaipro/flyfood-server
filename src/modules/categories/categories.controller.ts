import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/base-category.dto';
import { CountTabResponseDTO, GetCategoriesQueryDto, PaginationCategoryDTO } from './dto/category-pagination.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { CategoryTreeResponse } from './response/category-tree.response';
import { CategoryDetailResponse, CategoryProductsResponse, CategoryPaginationResponse, CategoryBaseResponse, CategoryActiveResponse, CategorySearchResponse } from './response/category.response';
import { UpdateSortCategoryDto } from './dto/modify-category.dto';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { ActionName, CurrentUser, Public } from '@common/decorators';
import { TokenData } from '@common/interfaces/auth.interfare';
import { BaseResponse, PaginatedResponse } from '@common/dto';
import { CategoryEntity } from '@database/entities/category.entity';

@ApiBearerAuth()
@ApiTags('Quản lí danh mục')
@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoryService: CategoriesService) { }

    @Public()
    @ActionName('table', 'Quản lí danh mục theo bảng')
    @ApiSwaggerGenerate('Lấy danh sách danh mục dang bảng', 'https://jira.overate-vntech.com/browse/CRM-8', CategoryPaginationResponse)
    @Get('/table')
    async getCategories(@Query() query: PaginationCategoryDTO, @CurrentUser() user: TokenData) {
        return await this.categoryService.getCategoriesTable(query, user);
    }

    // Danh sách danh mục dạng cây (mind map)
    @ActionName('tree', 'Quản lí danh mục dạng cây')
    @ApiSwaggerGenerate('Lấy danh sách danh mục dạng cây', 'https://jira.overate-vntech.com/browse/CRM-10', CategoryTreeResponse)
    @Get('/tree')
    async getCategoriesTree(@Query('status') status: number, @CurrentUser() user: TokenData) {
        return await this.categoryService.getCategoriesTree(+status, user);
    }

    // create a new category
    @ActionName('create', 'Tạo mới danh mục')
    @ApiSwaggerGenerate('Tạo mới danh mục', 'trạng thái tạo mới mặc định là active', CategoryBaseResponse)
    @Post('/create')
    async create(@Body() createCategoryDto: CreateCategoryDto, @CurrentUser() user: TokenData): Promise<CategoryEntity> {
        return await this.categoryService.create(createCategoryDto, user);
    }

    @ActionName('sort', 'Sắp xếp danh mục')
    @ApiSwaggerGenerate('Cập nhập vị trí thứ tự của danh mục', '', BaseResponse)
    @Post('update-sort')
    async updateSortCategory(@CurrentUser() user: TokenData, @Body() queries: UpdateSortCategoryDto) {
        return this.categoryService.updateSortCategory(user,queries);
    }

    @ActionName('countTab', 'Đếm số lượng danh mục theo tab')
    @ApiSwaggerGenerate('Cập nhật mới danh mục', '', CategoryEntity)
    @Post(':id/update')
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateCategoryDto: CreateCategoryDto,
        @CurrentUser() user: TokenData,
    ): Promise<CategoryEntity> {
        return await this.categoryService.updateCategory(id, updateCategoryDto, user);
        
    }

    @ActionName('delete', 'Xóa danh mục')
    @ApiSwaggerGenerate('Xóa mới danh mục', 'https://jira.overate-vntech.com/browse/CRM-20', BaseResponse)
    @Post(':id/delete')
    async deleteCategory(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: TokenData) {
        return this.categoryService.deleteCategory(id, user);
    }

    @ActionName('change-status', 'Cập nhật trạng thái danh mục')
    @ApiSwaggerGenerate('Cập nhật trạng thái danh mục', 'https://jira.overate-vntech.com/browse/CRM-18', BaseResponse)
    @Post(':id/change-status')
    async changeCategoryStatus(@Param('id', ParseIntPipe) id: number, @Body() body: ChangeStatusDto, @CurrentUser() user: TokenData) {
        return await this.categoryService.changeStatus(id, body.status, user);
    }

    @ActionName('detail', 'Chi tiết danh mục')
    @ApiSwaggerGenerate('Chi tiết danh mục', 'https://jira.overate-vntech.com/browse/CRM-12', CategoryDetailResponse)
    @Get(':id/detail')
    async getDetailCategory(@CurrentUser() user: TokenData, @Param('id', ParseIntPipe) id: number) {
        return  await this.categoryService.detail(id, user);
    }

    @Public()
    @ActionName('products', 'Lấy danh sách sản phẩm theo danh mục')
    @ApiSwaggerGenerate('Lấy danh sách sản phẩm theo danh mục', '', [CategoryProductsResponse])
    @Get('/products')
    async getProductsByCategory(@CurrentUser() user: TokenData, @Query() query: GetCategoriesQueryDto) {
        return this.categoryService.getProductsByCategory(user, query);
    }

    @ActionName('search', 'Search danh mục')
    @ApiSwaggerGenerate('Tìm kiếm danh mục', '', CategorySearchResponse, true)
    @Get('/search')
    async getCategoriesSearch(@CurrentUser() user: TokenData, @Query() query:{keyword:string}){
        return this.categoryService.getCategorySearch(query.keyword);
    }

    @ActionName('active', 'Xem danh mục hoạt động')
    @ApiSwaggerGenerate('Xem danh mục hoạt động', '', CategoryActiveResponse, true)
    @Get('/active')
    async getCategoryActive(@CurrentUser() user: TokenData){
        return this.categoryService.getCategoryActive();
    }
    
}
