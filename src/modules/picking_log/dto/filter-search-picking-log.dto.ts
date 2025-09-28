import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, IsDateString, IsEnum } from 'class-validator';
import { Type,Transform } from 'class-transformer';
import { PaginationDto } from '@common/dto';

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

export class PickingLogSearchDto extends PaginationDto{
  @ApiPropertyOptional({ 
    description: 'Từ khóa tìm kiếm (mã đơn hàng, tên sản phẩm, tên nhân viên)',
    example: 'ORDER-2024' 
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ 
    description: 'ID đơn hàng',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  order_id?: number;

  @ApiPropertyOptional({ 
    description: 'ID sản phẩm',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  product_id?: number;

  @ApiPropertyOptional({ 
    description: 'ID SKU sản phẩm',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  product_sku_id?: number;

  @ApiPropertyOptional({ 
    description: 'ID vị trí kho',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  location_id?: number;

  @ApiPropertyOptional({ 
    description: 'ID nhân viên thực hiện',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  picked_by?: number;

  @ApiPropertyOptional({ 
    description: 'Loại hành động picking',
    enum: PickingActionType,
    example: PickingActionType.PICK 
  })
  @IsOptional()
  @IsEnum(PickingActionType)
  action_type?: PickingActionType;

  @ApiPropertyOptional({ 
    description: 'Trạng thái picking',
    enum: PickingStatus,
    example: PickingStatus.PENDING 
  })
  @IsOptional()
  @IsEnum(PickingStatus)
  status?: PickingStatus;

  @ApiPropertyOptional({ 
    description: 'Ngày picking từ',
    example: '2024-01-01' 
  })
  @IsOptional()
  @IsDateString()
  picked_at_from?: string;

  @ApiPropertyOptional({ 
    description: 'Ngày picking đến',
    example: '2024-12-31' 
  })
  @IsOptional()
  @IsDateString()
  picked_at_to?: string;

}