import { Controller, Get, Post, Body, UseGuards, Delete, Param, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { AuthGuard } from '@nestjs/passport';

import { RolesGuard } from '@guards/roles.guard';
import { Roles } from '@common/decorators';
import { UserRole } from '@common/constant';
import { CreateOrderDto } from './dto/create.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { OrderResponseDto, PaginatedOrderResponse } from './response/order-pagination.response';
import { SearchOrderDto } from './dto/search.dto';
import { UpdateOrderDto } from './dto/update.dto';

@ApiBearerAuth()
@ApiTags('Quản lí đơn hàng')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @ApiSwaggerGenerate(
    'Danh sách đơn hàng',
    'API lấy danh sách đơn hàng có phân trang và tìm kiếm',
    PaginatedOrderResponse,
    false,
  )
  @Get()
  findAll(@Query() query: SearchOrderDto) {
    return this.ordersService.searchOrders(query);
  }


  @Get(':id')
  @ApiSwaggerGenerate(
    'Lấy đơn hàng theo ID',
    'Lấy thông tin chi tiết của một đơn hàng theo ID',
    OrderResponseDto
  )
  async getOrderById(@Param('id') id: number): Promise<OrderResponseDto> {
    return this.ordersService.getOrderById(id);
  }

  @Post('update/:id')
  @ApiSwaggerGenerate(
    'Cập nhật đơn hàng',
    'Cập nhật thông tin của một đơn hàng theo ID',
    OrderResponseDto
  )
  async updateOrder(@Param('id') id: number, @Body() updateOrderDto: UpdateOrderDto): Promise<OrderResponseDto> {
    return this.ordersService.updateOrder(id, updateOrderDto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate(
    'Xóa đơn hàng',
    'Xóa một đơn hàng theo ID',
  )
  async deleteOrder(@Param('id') id: number) {
    return this.ordersService.deleteOrder(id);
  }

  @Roles(UserRole.CUSTOMER)
  @ApiSwaggerGenerate(
    'Tạo mới đơn hàng',
    '',
    OrderResponseDto
  )
  @Post()
  create(@Body() body: CreateOrderDto) {
    return this.ordersService.createOrder(body);
  }

  // Endpoint khác: integrate from webhook, update status, etc.
}