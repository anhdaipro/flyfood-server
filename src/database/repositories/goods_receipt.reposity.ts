import { GoodsReceipt } from '@database/entities/goods_receipts.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class GoodsReceiptRepository extends Repository<GoodsReceipt> {
  constructor(readonly dataSource: DataSource) {
    super(GoodsReceipt, dataSource.createEntityManager());
  }
}