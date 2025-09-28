import { ApiProperty } from "@nestjs/swagger";
import { IsNumber } from "class-validator";
export class AddProductGiftDto{

    @ApiProperty({type: Number})
    @IsNumber()
    product_id: number;

    @ApiProperty({type: Number})
    @IsNumber()
    product_sku_id: number;

}

export class ModifyListProductGiftDto{
    @ApiProperty({type: [AddProductGiftDto]})
    products: AddProductGiftDto[];
}