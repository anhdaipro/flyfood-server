import { Controller, Post, Body, Get, Param, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { PurchaseOrdersService } from './purchase-orders.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '@guards/roles.guard';
import { Roles } from '@common/decorators';
import { UserRole } from '@common/constant';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { PurchaseOrder } from '@database/entities/purchase_order.entity';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { FilterPurchaseOrderDto } from './dto/filter-purchase-order.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('purchase-orders')
@ApiBearerAuth()
@ApiTags('Quản lí mua hàng')
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrdersService: PurchaseOrdersService) {}

  @Roles(UserRole.ADMIN)
  @Post()
  create(@Body() body: CreatePurchaseOrderDto) {
    return this.purchaseOrdersService.create(body);
  }

  @Roles(UserRole.ADMIN)
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.purchaseOrdersService.findOne(id);
  }

  @Get()
  findAll(@Query() query: FilterPurchaseOrderDto) {
    return this.purchaseOrdersService.findAll(query);
  }

  @Post(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePurchaseOrderDto: UpdatePurchaseOrderDto,
  ): Promise<PurchaseOrder> {
    return this.purchaseOrdersService.update(id, updatePurchaseOrderDto);
  }
  @Post(':id/delete')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.purchaseOrdersService.remove(id);
  }

  @Roles(UserRole.ADMIN)
  @Post(':id/receive')
  markAsReceived(
    @Param('id', ParseIntPipe) id: number,
    @Body('receivedDate') receivedDate: string,
  ): Promise<PurchaseOrder> {
    return this.purchaseOrdersService.markAsReceived(id, receivedDate);
  }
}