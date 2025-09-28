import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { GoodsReceiptService } from './goods-receipt.service';
import { CreateGoodsReceiptDto } from './dto/create-goods-receipt.dto';
import { GoodsReceipt } from '@database/entities/goods_receipts.entity';
import { FilterGoodsReceiptDto } from './dto/filter.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('goods-receipts')
@ApiBearerAuth()
@ApiTags('Quản lí phiếu nhập')
export class GoodsReceiptController {
  constructor(private readonly service: GoodsReceiptService) {}

  @Post()
  create(@Body() dto: CreateGoodsReceiptDto): Promise<GoodsReceipt> {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() query: FilterGoodsReceiptDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<GoodsReceipt | null> {
    return this.service.findOne(+id);
  }
}