import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { PaginationDto } from '@common/dto';


export class BranchSearchDto extends PaginationDto{
  @ApiPropertyOptional({ 
    description: 'Từ khóa tìm kiếm (tên, địa chỉ, mô tả)',
    example: 'Hà Nội' 
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ 
    description: 'Trạng thái chi nhánh',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  status?: number;

  @ApiPropertyOptional({ 
    description: 'Số điện thoại',
    example: '0123' 
  })
  @IsOptional()
  @IsString()
  phone?: string;

}