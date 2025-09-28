import { PartialType } from '@nestjs/swagger';
import { CreateExternalProductMappingDto } from './create-external-product-mapping.dto';

export class UpdateExternalProductMappingDto extends PartialType(CreateExternalProductMappingDto) {}
