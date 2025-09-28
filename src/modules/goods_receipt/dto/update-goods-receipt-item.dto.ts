import { PartialType } from '@nestjs/mapped-types';
import { CreateGoodsReceiptItemDto } from './create-goods-receipt-item.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateGoodsReceiptItemDto extends PartialType(CreateGoodsReceiptItemDto) {
  @ApiPropertyOptional({ description: 'ID chi tiết cần update' })
  id: number;
}
