import { Public } from '@common/decorators';
import { Controller, Get, Post, Req } from '@nestjs/common';

@Public()
@Controller('permissions')
export class PermissionController {
    @Get('actions')
    getActions(@Req() req) {
        const swaggerDoc = req.res.locals.swaggerDoc;
        const result = {};

        for (const path in swaggerDoc.paths) {
            for (const method in swaggerDoc.paths[path]) {
                const item = swaggerDoc.paths[path][method];
                const controller = item.tags?.[0] || 'Unknown';
                // Lấy tên hàm thay vì cả operationId
                const fullOperationId = item.operationId || `${method.toUpperCase()} ${path}`;
                const action = fullOperationId.includes('_')
                ? fullOperationId.split('_').pop()
                : fullOperationId;

                if (!result[controller]) {
                    result[controller] = [];
                }
                result[controller].push({
                action, // chỉ còn "getUsers"
                method: method.toUpperCase(),
                path,
                summary: item.summary || '',
                description: item.description || ''
                });
            }
        }
        return result;
    }
    @Post('create')
    create() {
        
    }
}
