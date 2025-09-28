import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AttributesService } from './attributes.service';
import { AttributeCreateDto, AttributeUpdateDto, IdAttributeDto } from './dto/attribute-create.dto';
import { AttributeCountByTabDto, AttributeListDto } from './dto/attribute-list.dto';
import {
    AttributeCountResponse,
    AttributeListResponsePagination,
    AttributeResponse,
    AttributeWithOptionResponse
} from './response/attribute.response';
import { ActionName, CurrentUser } from '@common/decorators';
import { TokenData } from '@common/interfaces/auth.interfare';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { BaseResponse } from '@common/dto';

@ApiBearerAuth()
@ApiTags('Quản lí thuộc tính')
@Controller('attributes')
export class AttributesController {
    constructor(private readonly attributesService: AttributesService) {}

    @ApiSwaggerGenerate('Tạo mới thuộc tính', 'Trả về thuôc tính mới tạo', AttributeResponse)
    @ActionName('create', 'Tạo mới')
    @Post('create')
    async create(@CurrentUser() tokenData: TokenData, @Body() dto: AttributeCreateDto) {
        return await this.attributesService.createAttribute(tokenData, dto);
    }

    @ActionName('getAll', 'Xem danh sách')
    @ApiSwaggerGenerate('Lấy danh sách thuộc tính', 'Trả về danh sách thuộc tính', AttributeListResponsePagination)
    @Get('')
    async get(@CurrentUser() tokenData: TokenData, @Query() dto: AttributeListDto) {
        return this.attributesService.getListAttribute(tokenData, dto)
    }

    @Get('active')
    async listActive(){
        return this.attributesService.getListActive()
    }
    @ApiSwaggerGenerate('Cập nhật thuộc tính', 'https://jira.overate-vntech.com/browse/CRM-28', AttributeResponse)
    @Post(':id/update')
    async update(@CurrentUser() tokenData: TokenData, @Param('id', ParseIntPipe) id: number, @Body() dto: AttributeUpdateDto) {
        return await this.attributesService.updateAttribute(tokenData, id, dto);
    }

    @ApiSwaggerGenerate('Xóa thuộc tính', 'https://jira.overate-vntech.com/browse/CRM-32', BaseResponse)
    @Post(':id/delete')
    async delete(@CurrentUser() tokenData: TokenData, @Param('id', ParseIntPipe) id: number) {
        await this.attributesService.deleteAttribute(tokenData, id);
        return BaseResponse;
    }

    @ApiSwaggerGenerate('Thay đổi trạng thái thuộc tính', 'https://jira.overate-vntech.com/browse/CRM-30', BaseResponse)
    @Post(':id/change-status')
    async changeStatus(@CurrentUser() tokenData: TokenData, @Param('id', ParseIntPipe) id: number) {
        return await this.attributesService.changeStatusAttribute(tokenData, id);
    }

    @ApiSwaggerGenerate('Đếm số lượng thuộc tính từng tab', 'Chưa có task', AttributeCountResponse)
    @Get('count-by-tab')
    async countByTab(@CurrentUser() tokenData: TokenData, @Query() dto: AttributeCountByTabDto) {
        const response = await this.attributesService.countByTab(tokenData, dto);
        return new AttributeCountResponse(response);
    }

    @ApiSwaggerGenerate('Chi tiết thuộc tính', 'https://jira.overate-vntech.com/browse/CRM-24', AttributeWithOptionResponse)
    @Get(':id/detail')
    async getById(@CurrentUser() tokenData: TokenData, @Param('id', ParseIntPipe) id: number) {
        return await this.attributesService.getAttributeById(tokenData, id);
    }


    @ApiSwaggerGenerate("Thay đổi trạng thái option thuộc tính", 'Chưa có task', BaseResponse)
    @Post(':id/change-status-option')
    async changeStatusOption(@CurrentUser() tokenData: TokenData, @Param('id', ParseIntPipe) id: number, @Body() body: IdAttributeDto) {
        return await this.attributesService.changeStatusAttributeOption(tokenData, id, body.attribute_id);
    }

    transformAttributeWithOption(template: any) {
        return template.flatMap(
            (category: any) =>
                category.attributeMap?.map((attributeMap: any) => ({
                    id: attributeMap.attribute.id,
                    name: attributeMap.attribute.name,
                    description: attributeMap.attribute.description,
                    type: attributeMap.attribute.type,
                    is_filterable: attributeMap.attribute.is_filterable,
                    status: attributeMap.attribute.status,
                    attribute_options:
                        attributeMap.attributeOptions?.map((attributeOption: any) => ({
                            id: attributeOption.id,
                            value: attributeOption.value,
                            display_order: attributeOption.display_order,
                        })) || [],
                })) || [],
        );
    }
}
