import { Controller, Get, Post, Patch, Delete, Param, Body, Query, ParseIntPipe } from '@nestjs/common';
import { PutawayService } from './putaway_log.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreatePutawayDto } from './dto/create-putaway.dto';
import { UpdatePutawayDto } from './dto/update-putaway.dto';
import { QueryPutawayDto } from './dto/query-putaway.dto';
import { ApiSwaggerGenerate } from '@common/decorators/swagger.decorator';
import { PutawayResponseDto } from './response/putaway-response.dto';
@ApiTags('Đưa hàng lên kệ')
@Controller('putaway')
@ApiBearerAuth()
export class PutawayController {
  constructor(private readonly putawayService: PutawayService) {}

  @Post()
  @ApiSwaggerGenerate('Tạo mục nhập kho', 'Tạo mục nhập kho mới', PutawayResponseDto)
  create(@Body() dto: CreatePutawayDto) {
    return this.putawayService.create(dto);
  }

  @Patch(':id')
  @ApiSwaggerGenerate('Cập nhật mục nhập kho', 'Cập nhật thông tin mục nhập kho theo ID', PutawayResponseDto)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePutawayDto) {
    return this.putawayService.update(id, dto);
  }

  @Delete(':id')
  @ApiSwaggerGenerate('Xóa mục nhập kho', 'Xóa mục nhập kho theo ID')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.putawayService.delete(id);
  }

  @Get(':id')
  @ApiSwaggerGenerate('Lấy chi tiết mục nhập kho', 'Lấy chi tiết một mục nhập kho theo ID', PutawayResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.putawayService.findOne(id);
  }

  @Get()
  @ApiSwaggerGenerate('Danh sách mục nhập kho', 'Danh sách mục nhập kho có phân trang và search', PutawayResponseDto, false)
  findAll(@Query() query: QueryPutawayDto) {
    return this.putawayService.findAll(query);
  }
}
