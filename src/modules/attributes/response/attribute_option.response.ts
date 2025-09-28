import { ATTRIBUTE_OPTION_STATUS } from "@common/constant/attribute";
import { ApiProperty } from "@nestjs/swagger";
import { Exclude } from "class-transformer";

@Exclude()
export class AttributeOptionBaseResponse{
    @ApiProperty({
            example: 1
        })
    id: number;
    @ApiProperty({
        example: "Màu sắc"
    })
    value: string;
    @ApiProperty({
        example: 1
    })
    display_order: number;
    @ApiProperty({
        example: ATTRIBUTE_OPTION_STATUS.ACTIVE
    })
    status: ATTRIBUTE_OPTION_STATUS;
    constructor(partial: Partial<AttributeOptionBaseResponse>) {
        Object.assign(this, partial);
    }
}