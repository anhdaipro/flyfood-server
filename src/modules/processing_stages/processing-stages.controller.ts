// src/processing-stages/processing-stages.controller.ts
import { Controller, Get, Post, Patch, Delete, Param, Body, ParseIntPipe } from '@nestjs/common';
import { ProcessingStagesService } from './processing-stages.service';
import { CreateProcessingStageDto } from './dto/create-processing-stage.dto';
import { UpdateProcessingStageDto } from './dto/update-processing-stage.dto';
import { ReorderStagesDto } from './dto/reorder-stages.dto';
import { ProcessingStageResponseDto } from './dto/processing-stage-response.dto';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { ApiTags } from '@nestjs/swagger';

@ApiTags("Quản lí quy trình sản xuất")
@Controller('processing-stages')
export class ProcessingStagesController {
  constructor(private readonly service: ProcessingStagesService) {}

  @Post()
  @ApiSwaggerGenerate('Create processing stage', 'Creates a new processing stage for a product SKU.', ProcessingStageResponseDto)
  create(@Body() dto: CreateProcessingStageDto): Promise<ProcessingStageResponseDto> {
    return this.service.create(dto);
  }

  @Get()
  @ApiSwaggerGenerate('Get all processing stages', 'Retrieves all processing stages.', ProcessingStageResponseDto, true)
  findAll(): Promise<ProcessingStageResponseDto[]> {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiSwaggerGenerate('Get processing stage by ID', 'Retrieves a specific processing stage.', ProcessingStageResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number): Promise<ProcessingStageResponseDto> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiSwaggerGenerate('Update processing stage', 'Updates a processing stage.', ProcessingStageResponseDto)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProcessingStageDto): Promise<ProcessingStageResponseDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate('Delete processing stage', 'Deletes a processing stage.')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.service.remove(id);
  }

  @Get('sku/:skuId')
  @ApiSwaggerGenerate('Get stages by SKU', 'Retrieves stages for a product SKU.', ProcessingStageResponseDto, true)
  getStagesBySku(@Param('skuId', ParseIntPipe) skuId: number): Promise<ProcessingStageResponseDto[]> {
    return this.service.getStagesBySku(skuId);
  }

  @Patch('reorder/:skuId')
  @ApiSwaggerGenerate('Reorder stages for SKU', 'Reorders stages for a product SKU.', ProcessingStageResponseDto, true)
  reorderStages(@Param('skuId', ParseIntPipe) skuId: number, @Body() dto: ReorderStagesDto): Promise<ProcessingStageResponseDto[]> {
    return this.service.reorderStages(skuId, dto);
  }

  @Patch(':id/assign-team/:teamId')
  @ApiSwaggerGenerate('Assign team to stage', 'Assigns a team to a processing stage.', ProcessingStageResponseDto)
  assignTeam(@Param('id', ParseIntPipe) id: number, @Param('teamId', ParseIntPipe) teamId: number): Promise<ProcessingStageResponseDto> {
    return this.service.assignTeam(id, teamId);
  }
}