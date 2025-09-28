import { MaterialsConversionRepository } from '@database/repositories/materials_conversion.reposity';
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  providers: [MaterialsConversionRepository],
  exports: [MaterialsConversionRepository],
})
export class MaterialsConversionModule {}