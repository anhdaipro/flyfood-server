import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GoodsReceiptItem } from '@database/entities/goods_receipt_items.entity';
import { GoodsReceipt } from '@database/entities/goods_receipts.entity';
import { CreateGoodsReceiptDto } from './dto/create-goods-receipt.dto';
import { GoodsReceiptRepository } from '@database/repositories/goods_receipt.reposity';
import { GoodsReceiptItemRepository } from '@database/repositories/goods_receipt_item.reposity';
import { FilterGoodsReceiptDto } from './dto/filter.dto';
import { generateUniqueCodeNo } from '@common/utils/func_help';
import { PurchaseOrderItemRepository } from '@database/repositories/purchase_order_item.reposity';

@Injectable()
export class GoodsReceiptService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly receiptRepo: GoodsReceiptRepository,
    private readonly itemRepo: GoodsReceiptItemRepository,
    private readonly purchaseOrderItemRepository: PurchaseOrderItemRepository,

  ) {}

  // Tạo goods receipt kèm items trong transaction
    async create(dto: CreateGoodsReceiptDto): Promise<GoodsReceipt> {
        const { items, supplier_id, warehouse_id,purchase_order_id } = dto;
        const aPOItem = await this.purchaseOrderItemRepository.find({
            where: {
                purchase_order_id,
            },
        })
        const mapSkuQtyPOItem =new Map<number, number>();
        aPOItem.forEach(item => {
            mapSkuQtyPOItem.set(item.product_sku_id, item.quantity*1);
        });
        if(aPOItem.length == 0) {
            throw new Error('Không tìm thấy đơn hàng tương ứng');
        }
        for (const item of items) {
            if (!mapSkuQtyPOItem.has(item.product_sku_id)) {
                throw new Error('Không tìm thấy đơn hàng tương ứng');
            }
            const qty = mapSkuQtyPOItem.get(item.product_sku_id) || 0;
            if(qty == 0) {
               continue
            }
            item.ordered_qty = qty;
            
        }
        return this.dataSource.transaction(async manager => {
            const code_no = await generateUniqueCodeNo('P', this.receiptRepo);
            const receipt = manager.create(GoodsReceipt, {
                purchase_order_id,
                supplier_id ,
                warehouse_id,
                code_no,
            });

            const savedReceipt = await manager.save(GoodsReceipt, receipt);
            const total = items.reduce((sum, item) => sum + item.price*item.received_qty, 0);
            receipt.total_amount = total;
            await manager.save(GoodsReceipt, savedReceipt);
            const aItem = dto.items.map(item =>
                manager.create(GoodsReceiptItem, {
                ...item,
                receipt: savedReceipt,
                ordered_qty: item.ordered_qty,
                }),
            );

            await manager.save(GoodsReceiptItem, aItem);
            return savedReceipt;
        });
    }

    async findAll(query: FilterGoodsReceiptDto): Promise<{ data: GoodsReceipt[]; total: number }> {
        const page = query.page || 1;
        const limit = query.limit || 10;

        const qb = this.receiptRepo.createQueryBuilder('gr')
            .leftJoinAndSelect('gr.supplier', 'supplier')
            .leftJoinAndSelect('gr.warehouse', 'warehouse')
            .leftJoinAndSelect('gr.purchase_order', 'purchase_order');

        // Filter
        if (query.supplier_id) {
            qb.andWhere('gr.supplier_id = :supplier_id', { supplier_id: query.supplier_id });
        }

        if (query.status !== undefined) {
            qb.andWhere('gr.status = :status', { status: query.status });
        }

        if (query.date_from) {
            qb.andWhere('gr.receipt_date >= :date_from', { date_from: query.date_from });
        }

        if (query.date_to) {
            qb.andWhere('gr.receipt_date <= :date_to', { date_to: query.date_to });
        }

        // Pagination
        qb.skip((page - 1) * limit)
            .take(limit)
            .orderBy('gr.receipt_date', 'DESC'); // order mới nhất trước

        const [data, total] = await qb.getManyAndCount();

        return { data, total };
    }

    async findOne(id: number): Promise<GoodsReceipt | null> {
        return this.receiptRepo.findOne({
        where: { id },
        });
    }
}
