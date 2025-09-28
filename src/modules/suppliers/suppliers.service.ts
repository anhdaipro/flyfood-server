import { Injectable } from '@nestjs/common';
import {ILike } from 'typeorm';
import { Supplier } from '@database/entities/supplier.entity';
import { SupplierRepository } from '@database/repositories/supplier.reposity';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { FilterSupplierDto } from './dto/filter-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async create(data: CreateSupplierDto): Promise<Supplier> {
    const supplier = this.supplierRepository.create(data);
    return this.supplierRepository.save(supplier);
  }

  // Lấy tất cả supplier
  async findAll(params: FilterSupplierDto): Promise<Supplier[]> {
    const where: any = {};

    if (params?.name) {
      where.name = ILike(`%${params.name}%`); // tìm tên gần đúng
    }
    if (params?.status !== undefined) {
      where.status = params.status;
    }

    return this.supplierRepository.find({
      where,
    });
  }

  // Lấy supplier theo id
  async findOne(id: number): Promise<Supplier | null> {
    return this.supplierRepository.findOne({ where: { id }});
  }

  // Cập nhật supplier
  async update(id: number, data: UpdateSupplierDto): Promise<Supplier> {
    const supplier = await this.findOne(id);
    if (!supplier) {
      throw new Error('Supplier not found');
    }
    Object.assign(supplier, data);
    return this.supplierRepository.save(supplier);
  }

  // Xóa supplier
  async remove(id: number): Promise<void> {
    await this.supplierRepository.delete(id);
  }
}