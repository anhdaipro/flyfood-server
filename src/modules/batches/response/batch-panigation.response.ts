import { PaginatedResponse } from "@common/dto";
import { BatchEntity } from "@database/entities/batches.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";

export class BatchPanigationResponse extends PaginatedResponse<BatchEntity> {
    @ApiProperty({ type: BatchEntity, isArray: true })
    @Type(() => BatchEntity)
    declare list: BatchEntity[];
    constructor(data: PaginatedResponse<BatchEntity>) {
        super(data);
    }
}