import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsDate, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateGoodsIssueItemDto } from './create-goods-issue-item.dto';

export class CreateGoodsIssueDto {
  @ApiProperty()
  @IsString()
  code_no: string;

  @ApiProperty()
  @IsInt()
  warehouse_id: number;

  @ApiProperty({ required: false })
  @IsInt()
  employee_id: number;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsDate()
  @Type(() => String)
  issue_date: string;

  @ApiProperty({ required: false, default: '' })
  @IsString()
  note: string;

  @ApiProperty({ type: [CreateGoodsIssueItemDto] })
  @ValidateNested({ each: true })
  @Type(() => CreateGoodsIssueItemDto)
  @IsArray()
  items: CreateGoodsIssueItemDto[];
}
