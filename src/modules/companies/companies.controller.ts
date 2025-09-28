import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CompaniesService } from './companies.servie';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CompanyEntity } from '@database/entities/company.entity';
import { ActionName } from '@common/decorators';

@ApiTags('Quản lí công ty')
@ApiBearerAuth()
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post('create')
  @ActionName('create', 'Tạo công ty')
  @ApiOperation({ summary: 'Tạo công ty mới' })
  @ApiResponse({ status: 201, type: CompanyEntity })
  create(@Body() createCompanyDto: CreateCompanyDto) {
    return this.companiesService.create(createCompanyDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách công ty' })
  @ApiResponse({ status: 200, type: [CompanyEntity] })
  findAll() {
    return this.companiesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy thông tin công ty theo ID' })
  @ApiResponse({ status: 200, type: CompanyEntity })
  findOne(@Param('id') id: number) {
    return this.companiesService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin công ty' })
  @ApiResponse({ status: 200, type: CompanyEntity })
  update(@Param('id') id: number, @Body() updateCompanyDto: UpdateCompanyDto) {
    return this.companiesService.update(+id, updateCompanyDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa công ty' })
  @ApiResponse({ status: 200, type: CompanyEntity })
  remove(@Param('id') id: number) {
    return this.companiesService.remove(+id);
  }
}
