import { ApiOkResponse,ApiOperation} from "@nestjs/swagger";
import { applyDecorators } from '@nestjs/common';
export function ApiSwaggerGenerate(
    operationSummary: string = 'Api Operation Summary Default 123',
    operationDescription: string = 'Api Operation Description Default 123',
    responseType: any = null,
    isArray: boolean = false
) {
    const decorators = [
        ApiOkResponse({
            type: responseType,
            isArray,
        }),
        ApiOperation({ summary: operationSummary, description: operationDescription }),
    ];

    return applyDecorators(...decorators);
}
