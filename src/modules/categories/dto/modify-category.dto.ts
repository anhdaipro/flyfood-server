import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsNumber, ValidateNested } from "class-validator";

class CategorySortItemDto {
    @ApiProperty({ type: Number, description: "Id of the category" })
    @IsNumber()
    id: number;

    @ApiProperty({ type: Number, description: "Position of the category" })
    @IsNumber()
    position: number;
}

export class UpdateSortCategoryDto {
    @ApiProperty({ type: [CategorySortItemDto] })
    @IsArray({ message: "Danh sách cập nhập vị trí danh mục" })
    @ValidateNested({ each: true }) // Validate từng phần tử trong mảng
    @Type(() => CategorySortItemDto) // Cho class-transformer biết cách chuyển đổi
    sort_items: CategorySortItemDto[];
}

export class UpdateCategoryPositionDto{

    @ApiProperty({ type: CategorySortItemDto })
    @ValidateNested({ each: true }) // Validate từng phần tử trong mảng
    @Type(() => CategorySortItemDto) // Cho class-transformer biết cách chuyển đổi
    from: CategorySortItemDto;

    @ApiProperty({ type: CategorySortItemDto })
    @ValidateNested({ each: true }) // Validate từng phần tử trong mảng
    @Type(() => CategorySortItemDto) // Cho class-transformer biết cách chuyển đổi
    to: CategorySortItemDto;
}