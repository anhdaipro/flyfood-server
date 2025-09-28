import { Module } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { SupplierRepository } from '@database/repositories/supplier.reposity';
import { SuppliersController } from './suppliers.controller';

@Module({
  imports: [],
  controllers: [SuppliersController],
  providers: [SuppliersService, SupplierRepository],
  exports: [SuppliersService, SupplierRepository],
})
export class SuppliersModule {}