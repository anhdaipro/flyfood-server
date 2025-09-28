// src/team-transfers/team-transfers.service.ts
import { OrderItemRepository } from '@database/repositories/order_item.reposity';
import { TeamTransferRepository } from '@database/repositories/team_transfer.reposity';
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { CreateTeamTransferDto } from './dto/create-team-transfer.dto';
import { PaginatedTeamTransferResponseDto } from './dto/paginated-team-transfer-response.dto';
import { TeamTransferResponseDto } from './dto/team-transfer-response.dto';
import { TeamTransferEntity } from '@database/entities/team-transfer.entity';
@Injectable()
export class TeamTransfersService {
  constructor(
    private readonly teamTransferRepository: TeamTransferRepository,
    private readonly orderItemRepository: OrderItemRepository,
  ) {}

  async create(dto: CreateTeamTransferDto): Promise<TeamTransferResponseDto> {
    const orderItem = await this.orderItemRepository.findOne({ where: { id: dto.order_item_id } });
    if (!orderItem) throw new NotFoundException(`Mục đơn hàng với ID ${dto.order_item_id} không tìm thấy`);

    if (dto.quantity_transferred > orderItem.quantity) {
      throw new BadRequestException(`Số lượng giao (${dto.quantity_transferred}) không được vượt quá số lượng đặt (${orderItem.quantity})`);
    }

    const transfer = this.teamTransferRepository.create({
      ...dto,
      transferred_at: dto.transferred_at,
    });
    const saved = await this.teamTransferRepository.save(transfer);
    return this.mapToResponseDto(saved);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search: string = '',
  ): Promise<PaginatedTeamTransferResponseDto> {
    const skip = (page - 1) * limit;
    const [result, total] = await this.teamTransferRepository.findAndCount({
      relations: ['order_item', 'product_sku'],
      skip,
      take: limit,
      order: { transferred_at: 'DESC' },
    });

    return {
      list: result.map(this.mapToResponseDto),
      total_record: total,
      limit,
    };
  }

  async findOne(id: number): Promise<TeamTransferResponseDto> {
    const transfer = await this.teamTransferRepository.findOne({
      where: { id },
      relations: ['order_item', 'product_sku'],
    });
    if (!transfer) throw new NotFoundException(`Bản ghi giao sản phẩm với ID ${id} không tìm thấy`);
    return this.mapToResponseDto(transfer);
  }

  async findByOrderItemAndTeams(
    orderItemId: number,
    fromTeamId: number,
    toTeamId: number,
  ): Promise<TeamTransferEntity[]> {
    return this.teamTransferRepository.find({
      where: { order_item_id: orderItemId, from_team_id: fromTeamId, to_team_id: toTeamId },
    });
  }

  private mapToResponseDto(transfer: TeamTransferEntity): TeamTransferResponseDto {
    return {
      id: transfer.id,
      order_item_id: transfer.order_item_id,
      from_team_id: transfer.from_team_id,
      to_team_id: transfer.to_team_id,
      product_sku_id: transfer.product_sku_id,
      quantity_transferred: transfer.quantity_transferred,
      transferred_at: transfer.transferred_at,
      created_at: transfer.created_at,
      updated_at: transfer.updated_at,
    };
  }
}