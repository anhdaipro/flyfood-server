import { Controller, Get, Post, Patch, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { GoodsIssuesService } from './goods_issues.service';
import { GoodsIssueEntity } from '@database/entities/goods_issues.entity';
import { GoodsIssueDetailResponseDto } from './response/goods-issue-detail-response.dto';
import { CreateGoodsIssueDto } from './dto/create-goods-issue.dto';
import { UpdateGoodsIssueDto } from './dto/update-goods-issue.dto';
import { QueryGoodsIssueDto } from './dto/query-goods-issue.dto';
@ApiTags('Quản lí phiếu xuất kho')
@ApiBearerAuth()
@Controller('goods-issues')
export class GoodsIssuesController {
  constructor(private readonly service: GoodsIssuesService) {}

  @Post()
  @ApiSwaggerGenerate('Tạo phiếu xuất kho', 'Tạo mới phiếu xuất kho', GoodsIssueEntity)
  create(@Body() dto: CreateGoodsIssueDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @ApiSwaggerGenerate('Cập nhật phiếu xuất kho', 'Cập nhật phiếu xuất kho theo ID', GoodsIssueEntity)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateGoodsIssueDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate('Xóa phiếu xuất kho', 'Xóa phiếu xuất kho theo ID')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

    @Get(':id')
    @ApiSwaggerGenerate('Chi tiết phiếu xuất kho', 'Lấy phiếu xuất kho kèm items', GoodsIssueDetailResponseDto)
    async findOne(@Param('id', ParseIntPipe) id: number) {
    const issue = await this.service.findOne(id);
    return { issue, items: issue.items };
    }

  @Get()
  @ApiSwaggerGenerate('Danh sách phiếu xuất kho', 'Danh sách phiếu xuất kho phân trang và tìm kiếm', GoodsIssueEntity, true)
  findAll(@Query() query: QueryGoodsIssueDto) {
    return this.service.findAll(query);
  }
}
