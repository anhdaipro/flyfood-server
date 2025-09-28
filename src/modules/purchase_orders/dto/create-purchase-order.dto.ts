import { IsArray, IsEnum, IsInt, IsNumber, IsOptional, IsPositive, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PurchaseOrderStatus, PaymentStatus } from '@database/entities/purchase_order.entity';

class CreatePurchaseOrderItemDto {
  @IsInt()
  @IsPositive()
  product_id: number;

  @IsInt()
  @IsPositive()
  product_sku_id: number;

  @IsInt()
  @IsPositive()
  unit_id: number;

  @IsNumber()
  @IsPositive()
  quantity: number;

  @IsInt()
  @IsPositive()
  price: number;
}

export class CreatePurchaseOrderDto {
  @IsInt()
  @IsPositive()
  supplier_id: number;

  @IsNumber()
  @IsPositive()
  quantity: number;

  @IsEnum(PurchaseOrderStatus)
  @IsOptional()
  status: PurchaseOrderStatus;

  @IsEnum(PaymentStatus)
  @IsOptional()
  payment_status: PaymentStatus;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseOrderItemDto)
  items: CreatePurchaseOrderItemDto[];
}