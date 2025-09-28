import { PartialType } from '@nestjs/mapped-types';
import { CreateGoodsReceiptDto } from './create-goods-receipt.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateGoodsReceiptDto extends PartialType(CreateGoodsReceiptDto) {
  @ApiPropertyOptional({ description: 'ID đơn nhập hàng cần update' })
  id: number;
}
