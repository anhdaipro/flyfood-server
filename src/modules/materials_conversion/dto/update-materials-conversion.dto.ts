import { PartialType } from '@nestjs/swagger';
import { CreateMaterialsConversionDto } from './create-materials-conversion.dto';

export class UpdateMaterialsConversionDto extends PartialType(CreateMaterialsConversionDto) {}
