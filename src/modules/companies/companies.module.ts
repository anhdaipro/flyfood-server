import { Module } from '@nestjs/common';
import { CompaniesService } from './companies.servie';
import { CompaniesController } from './companies.controller';
import { CompanyRepository } from '@database/repositories/company.reposity';


@Module({
  imports: [],
  controllers: [CompaniesController],
  providers: [CompaniesService, CompanyRepository],
  exports: [CompaniesService, CompanyRepository],
})
export class CompaniesModule {}
