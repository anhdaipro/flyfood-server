import { Module } from '@nestjs/common';
import { GoodsReceiptService } from './goods-receipt.service';
import { GoodsReceiptController } from './goods-receipt.controller';
import { GoodsReceiptRepository } from '@database/repositories/goods_receipt.reposity';
import { GoodsReceiptItemRepository } from '@database/repositories/goods_receipt_item.reposity';
import { PurchaseOrdersModule } from '@modules/purchase_orders/purchase-orders.module';

@Module({
  imports: [PurchaseOrdersModule],
  providers: [GoodsReceiptService, GoodsReceiptRepository, GoodsReceiptItemRepository],
  controllers: [GoodsReceiptController],
  exports: [GoodsReceiptService, GoodsReceiptRepository, GoodsReceiptItemRepository],
})
export class GoodsReceiptModule {}
