import { Module } from '@nestjs/common';
import { ExternalProductMappingService } from './external_product_mapping.service';
import { ExternalProductMappingController } from './external_product_mapping.controller';
import { ExternalProductMappingRepository } from '@database/repositories/external_product_mapping.reposity';

@Module({
  imports: [],
  providers: [ExternalProductMappingService, ExternalProductMappingRepository],
  controllers: [ExternalProductMappingController],
  exports:[ExternalProductMappingService, ExternalProductMappingRepository]
})
export class ExternalProductMappingModule {}
