import { BranchRepository } from '@database/repositories/branch.reposity';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBrandDto } from './dto/create-brand.dto';
import { BranchEntity } from '@database/entities/branch.entity';
import { UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandsService {
  constructor(
    private readonly brandRepo: BranchRepository,
    private readonly branchReposity: BranchRepository,
  ) {}

  create(dto: CreateBrandDto): Promise<BranchEntity> {
    const { branch_id} = dto;
    const brach = this.branchReposity.findOneBy({ id: branch_id });
    if(!brach) {
        throw new HttpException('Chi nhánh không tồn tại', HttpStatus.BAD_REQUEST);
    }
    const brand = this.brandRepo.create(dto);
    return this.brandRepo.save(brand);
  }

  findAll(): Promise<BranchEntity[]> {
    return this.brandRepo.find();
  }

  findOne(id: number): Promise<BranchEntity| null> {
    return this.brandRepo.findOneBy({ id });
  }

  async update(id: number, dto: UpdateBrandDto): Promise<BranchEntity | null> {
    const brand = await this.findOne(id);
    if(!brand) {
        throw new HttpException('Chi nhánh không tồn tại', HttpStatus.BAD_REQUEST);
    }
    await this.brandRepo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const brand = await this.findOne(id);
    if(!brand) {
        throw new HttpException('Chi nhánh không tồn tại', HttpStatus.BAD_REQUEST);
    }
    await this.brandRepo.delete(id);
  }
}
