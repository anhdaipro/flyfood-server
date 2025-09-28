// src/processing-stages/processing-stages.service.ts
import { ProcessingStageRepository } from '@database/repositories/processing_stage.reposity';
import { ProductRepository } from '@database/repositories/product.reposity';
import { ProductSkuRepository } from '@database/repositories/product_sku.reposity';
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateProcessingStageDto } from './dto/create-processing-stage.dto';
import { ProcessingStageEntity } from '@database/entities/processing_stages.entity';
import { UpdateProcessingStageDto } from './dto/update-processing-stage.dto';
import { ReorderStagesDto } from './dto/reorder-stages.dto';

@Injectable()
export class ProcessingStagesService {
  constructor(
    private readonly processingStageRepository: ProcessingStageRepository,
    private readonly productRepository: ProductRepository,
    private readonly productSkuRepository: ProductSkuRepository,
  ) {}

  // CRUD Methods
  async create(createDto: CreateProcessingStageDto): Promise<ProcessingStageEntity> {
    const { product_id, product_sku_id, stage_name } = createDto;

    const product = await this.productRepository.findOne({ where: { id: product_id } });
    if (!product) throw new NotFoundException(`Product with ID ${product_id} not found`);

    const productSku = await this.productSkuRepository.findOne({ where: { id: product_sku_id } });
    if (!productSku) throw new NotFoundException(`Product SKU with ID ${product_sku_id} not found`);

    const existingStage = await this.processingStageRepository.findOne({
      where: { product_sku_id, stage_name },
    });
    if (existingStage) throw new BadRequestException(`Stage name '${stage_name}' already exists for this SKU`);

    const stage = this.processingStageRepository.create(createDto);
    return this.processingStageRepository.save(stage);
  }

  async findAll(): Promise<ProcessingStageEntity[]> {
    return this.processingStageRepository.find({ relations: ['product', 'product_sku'] });
  }

  async findOne(id: number): Promise<ProcessingStageEntity> {
    const stage = await this.processingStageRepository.findOne({
      where: { id },
      relations: ['product', 'product_sku'],
    });
    if (!stage) throw new NotFoundException(`ProcessingStage with ID ${id} not found`);
    return stage;
  }

  async update(id: number, updateDto: UpdateProcessingStageDto): Promise<ProcessingStageEntity> {
    const stage = await this.findOne(id);
    if (updateDto.stage_name) {
      const existing = await this.processingStageRepository.findOne({
        where: { product_sku_id: stage.product_sku_id, stage_name: updateDto.stage_name },
      });
      if (existing && existing.id !== id) throw new BadRequestException(`Stage name already exists`);
    }
    Object.assign(stage, updateDto);
    return this.processingStageRepository.save(stage);
  }

  async remove(id: number): Promise<void> {
    const stage = await this.findOne(id);
    await this.processingStageRepository.remove(stage);
  }

  // Additional Business Logics
  async getStagesBySku(skuId: number): Promise<ProcessingStageEntity[]> {
    const productSku = await this.productSkuRepository.findOne({ where: { id: skuId } });
    if (!productSku) throw new NotFoundException(`Product SKU with ID ${skuId} not found`);
    return this.processingStageRepository.find({
      where: { product_sku_id: skuId },
      order: { stage_order: 'ASC' },
    });
  }

  async reorderStages(skuId: number, reorderDto: ReorderStagesDto): Promise<ProcessingStageEntity[]> {
    const stages = await this.getStagesBySku(skuId);
    if (stages.length !== reorderDto.stage_ids.length) throw new BadRequestException('Mismatch in stage count');

    const stageMap = new Map(stages.map(s => [s.id, s]));
    reorderDto.stage_ids.forEach((id, index) => {
      const stage = stageMap.get(id);
      if (!stage) throw new BadRequestException(`Stage ID ${id} not found`);
      stage.stage_order = index + 1;
    });

    return this.processingStageRepository.save(Array.from(stageMap.values()));
  }

  async assignTeam(id: number, teamId: number): Promise<ProcessingStageEntity> {
    const stage = await this.findOne(id);
    stage.team_id = teamId;
    return this.processingStageRepository.save(stage);
  }
}