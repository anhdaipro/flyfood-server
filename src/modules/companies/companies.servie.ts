import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CompanyRepository } from '@database/repositories/company.reposity';

@Injectable()
export class CompaniesService {
  constructor(

    private readonly companyRepo: CompanyRepository,
  ) {}

  create(createCompanyDto: CreateCompanyDto) {
    const company = this.companyRepo.create(createCompanyDto);
    return this.companyRepo.save(company);
  }

  findAll() {
    return this.companyRepo.find();
  }

  async findOne(id: number) {
    const company = await this.companyRepo.findOne({ where: { id } });
    if (!company) throw new NotFoundException('Company not found');
    return company;
  }

  async update(id: number, updateCompanyDto: UpdateCompanyDto) {
    const company = await this.findOne(id);
    Object.assign(company, updateCompanyDto);
    return this.companyRepo.save(company);
  }

  async remove(id: number) {
    const company = await this.findOne(id);
    return this.companyRepo.remove(company);
  }
}
