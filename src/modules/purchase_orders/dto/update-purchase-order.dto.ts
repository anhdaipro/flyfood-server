import { IsEnum, IsInt, IsNumber, IsOptional, IsPositive } from 'class-validator';
import { PurchaseOrderStatus, PaymentStatus } from '@database/entities/purchase_order.entity';

export class UpdatePurchaseOrderDto {
  @IsInt()
  @IsPositive()
  @IsOptional()
  supplier_id?: number;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  quantity?: number;

  @IsEnum(PurchaseOrderStatus)
  @IsOptional()
  status?: PurchaseOrderStatus;

  @IsEnum(PaymentStatus)
  @IsOptional()
  payment_status?: PaymentStatus;

  @IsNumber()
  @IsOptional()
  outstanding_amount?: number;

  @IsOptional()
  received_date?: string;
}