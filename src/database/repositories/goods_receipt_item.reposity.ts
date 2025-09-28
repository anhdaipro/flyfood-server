import { GoodsReceiptItem } from '@database/entities/goods_receipt_items.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class GoodsReceiptItemRepository extends Repository<GoodsReceiptItem> {
  constructor(readonly dataSource: DataSource) {
    super(GoodsReceiptItem, dataSource.createEntityManager());
  }
  
  async findById(receipt_id: number): Promise<GoodsReceiptItem[]> {
    return this.find({ where: { receipt_id} });
  }
}