import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsInt, Min, IsDecimal, IsPositive, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export enum PickingActionType {
  PICK = 0,
  RETURN = 1,
  ADJUST = 2,
}

export enum PickingStatus {
  PENDING = 1,
  COMPLETED = 2,
  CANCELLED = 3,
}

export class CreatePickingLogDto {
  @ApiProperty({ 
    description: 'ID đơn hàng',
    example: 1 
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  orde_id: number;

  @ApiProperty({ 
    description: 'ID sản phẩm',
    example: 1 
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  product_id: number;

  @ApiProperty({ 
    description: 'ID SKU sản phẩm',
    example: 1 
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  product_sku_id: number;

  @ApiProperty({ 
    description: 'ID vị trí kho',
    example: 1 
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  location_id: number;

  @ApiProperty({ 
    description: 'Số lượng picking',
    example: 10.50 
  })
  @IsDecimal()
  @IsPositive()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({ 
    description: 'ID nhân viên thực hiện picking',
    example: 1 
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  picked_by: number;

  @ApiProperty({ 
    description: 'ID đơn vị đo lường',
    example: 1 
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  unit_id: number;

  @ApiProperty({ 
    description: 'Loại hành động picking',
    enum: PickingActionType,
    example: PickingActionType.PICK,
    required: false 
  })
  @IsOptional()
  @IsEnum(PickingActionType)
  action_type?: PickingActionType;

  @ApiProperty({ 
    description: 'Thời gian thực hiện picking',
    example: '2024-01-15T10:30:00Z',
    required: false 
  })
  @IsOptional()
  @IsDateString()
  picked_at: string;

  @ApiProperty({ 
    description: 'ID lô hàng',
    example: 1,
    required: false 
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  batch_id?: number;

  @ApiProperty({ 
    description: 'Trạng thái picking',
    enum: PickingStatus,
    example: PickingStatus.PENDING,
    required: false 
  })
  @IsOptional()
  @IsEnum(PickingStatus)
  status?: PickingStatus;
}