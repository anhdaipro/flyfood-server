// src/team-transfers/team-transfers.controller.ts
import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { TeamTransfersService } from './team-transfers.service';
import { CreateTeamTransferDto } from './dto/create-team-transfer.dto';
import { TeamTransferResponseDto } from './dto/team-transfer-response.dto';
import { PaginatedTeamTransferResponseDto } from './dto/paginated-team-transfer-response.dto';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { ApiTags, ApiBearerAuth} from '@nestjs/swagger';


@ApiTags('Quản lí giao sản phẩm')
@ApiBearerAuth()
@Controller('team-transfers')
export class TeamTransfersController {
  constructor(private readonly teamTransfersService: TeamTransfersService) {}

  @Post()
  @ApiSwaggerGenerate(
    'Tạo bản ghi giao sản phẩm',
    'Tạo mới một bản ghi giao sản phẩm giữa các tổ.',
    TeamTransferResponseDto,
  )
  create(@Body() dto: CreateTeamTransferDto): Promise<TeamTransferResponseDto> {
    return this.teamTransfersService.create(dto);
  }

  @Get()
  @ApiSwaggerGenerate(
    'Lấy danh sách bản ghi giao sản phẩm',
    'Lấy danh sách bản ghi giao sản phẩm với phân trang và tìm kiếm theo tên SKU.',
    PaginatedTeamTransferResponseDto,
  )
  findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search: string = '',
  ): Promise<PaginatedTeamTransferResponseDto> {
    return this.teamTransfersService.findAll(+page, +limit, search);
  }

  @Get(':id')
  @ApiSwaggerGenerate(
    'Lấy chi tiết bản ghi giao sản phẩm',
    'Lấy thông tin bản ghi giao sản phẩm theo ID.',
    TeamTransferResponseDto,
  )
  findOne(@Param('id') id: string): Promise<TeamTransferResponseDto> {
    return this.teamTransfersService.findOne(+id);
  }
}