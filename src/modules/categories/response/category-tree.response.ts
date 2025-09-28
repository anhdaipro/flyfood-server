import { ApiProperty } from '@nestjs/swagger';
import { CategoryBaseResponse } from './category.response';

export class CategoryTreeResponse extends CategoryBaseResponse {
    @ApiProperty({ type: [CategoryTreeResponse], description: 'Danh sách các danh mục con' })
    children: CategoryTreeResponse[];

    constructor(category: Partial<CategoryTreeResponse>) {
        super(category);
        this.children = category.children || [];
    }
}
