import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsString, IsDate, ValidateNested, IsArray, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { UpdateGoodsIssueItemDto } from './update-goods-issue-item.dto';

export class UpdateGoodsIssueDto {
  @ApiPropertyOptional({ description: 'ID kho' })
  @IsInt()
  warehouse_id: number;

  @ApiPropertyOptional({ description: 'ID nhân viên' })
  @IsInt()
  employee_id: number;

  @ApiPropertyOptional({ description: 'Ngày xuất kho', type: String })
  @IsDateString()
  @Type(() => String)
  issue_date: string;

  @ApiPropertyOptional({ description: 'Trạng thái' })
  @IsOptional()
  @IsInt()
  status?: number;

  @ApiPropertyOptional({ description: 'Ghi chú', default: '' })
  @IsString()
  note: string;

  @ApiPropertyOptional({ description: 'Danh sách item', type: [UpdateGoodsIssueItemDto] })
  @ValidateNested({ each: true })
  @Type(() => UpdateGoodsIssueItemDto)
  @IsArray()
  items: UpdateGoodsIssueItemDto[];
}
