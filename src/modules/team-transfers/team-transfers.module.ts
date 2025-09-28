// src/team-transfers/team-transfers.module.ts
import { Module } from '@nestjs/common';
import { TeamTransfersService } from './team-transfers.service';
import { TeamTransfersController } from './team-transfers.controller';
import { TeamTransferRepository } from '@database/repositories/team_transfer.reposity';
import { OrderItemRepository } from '@database/repositories/order_item.reposity';

@Module({
  imports: [],
  controllers: [TeamTransfersController],
  providers: [TeamTransfersService, TeamTransferRepository, OrderItemRepository],
  exports: [TeamTransfersService, TeamTransferRepository],
})
export class TeamTransfersModule {}