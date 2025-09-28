import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { Supplier } from '@database/entities/supplier.entity';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { FilterSupplierDto } from './dto/filter-supplier.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('suppliers')
@ApiTags('Nhà cung cấp')
@ApiBearerAuth()
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  create(@Body() data: CreateSupplierDto){
    return this.suppliersService.create(data);
  }

  @Post(':id')
  update(@Param('id') id: number, @Body() data: UpdateSupplierDto){
    return this.suppliersService.update(id, data);
  }

  @Get()
  findAll(@Query() params: FilterSupplierDto): Promise<Supplier[]> {
    return this.suppliersService.findAll(params);
  }

  @Get(':id')
  findOne(@Param('id') id: number){
    return this.suppliersService.findOne(id);
  }

  

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.suppliersService.remove(id);
  }
}
