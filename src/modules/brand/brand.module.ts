import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandsService } from './brand.service';
import { BrandsController } from './brand.controller';
import { BrandRepository } from '@database/repositories/brand.reposity';

@Module({
  imports: [],
  providers: [BrandsService, BrandRepository],
  controllers: [BrandsController],
  exports: [BrandsService, BrandRepository]
})
export class BrandsModule {}