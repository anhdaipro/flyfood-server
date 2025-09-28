import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  HttpCode,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { BranchService } from './branch.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { BranchSearchDto } from './dto/filter-search.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiExtraModels,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { BranchEntity } from '@database/entities/branch.entity';

@ApiTags('Quản lý chi nhánh')
@ApiExtraModels(BranchSearchDto)
@ApiBearerAuth()
@Controller('branches')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Tạo chi nhánh mới',
    description: 'Tạo một chi nhánh mới' 
  })
  @ApiBody({ type: CreateBranchDto })
  @ApiResponse({
    status: 201,
    description: 'Chi nhánh được tạo thành công',
    type: BranchEntity,
  })
  create(@Body() createBranchDto: CreateBranchDto) {
    return this.branchService.create(createBranchDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Lấy danh sách chi nhánh với phân trang và tìm kiếm',
    description: 'Trả về danh sách chi nhánh với bộ lọc và phân trang' 
  })
  @ApiResponse({
    status: 200,
    description: 'Danh sách chi nhánh phân trang',
    type: BranchEntity,
    isArray: true,
  })
  async findAll(
    @Query(ValidationPipe) searchDto: BranchSearchDto,
  ): Promise<BranchEntity[]> {
    return await this.branchService.findAllWithPaginationAndSearch(searchDto);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Lấy thông tin chi nhánh theo ID',
    description: 'Trả về thông tin chi tiết của chi nhánh theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của chi nhánh',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin chi nhánh',
    type: BranchEntity,
  })
  @ApiResponse({ status: 404, description: 'Chi nhánh không tồn tại' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.branchService.findOne(id);
  }

  @Get('name/:name')
  @ApiOperation({ 
    summary: 'Lấy thông tin chi nhánh theo tên',
    description: 'Trả về thông tin chi nhánh theo tên' 
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin chi nhánh',
    type: BranchEntity,
  })
  
  async findByName(@Param('name') name: string) {
    const branch = await this.branchService.findByName(name);
    return branch;
  }


  @Patch(':id')
  @ApiOperation({ 
    summary: 'Cập nhật thông tin chi nhánh',
    description: 'Cập nhật thông tin chi nhánh theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của chi nhánh',
    example: 1 
  })
  @ApiBody({ type: UpdateBranchDto })
  @ApiResponse({
    status: 200,
    description: 'Chi nhánh được cập nhật thành công',
    type: BranchEntity,
  })
  
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBranchDto: UpdateBranchDto,
  ) {
    return this.branchService.update(id, updateBranchDto);
  }

  @Patch(':id/activate')
  @ApiOperation({ 
    summary: 'Kích hoạt chi nhánh',
    description: 'Đặt trạng thái chi nhánh thành active (status = 1)' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của chi nhánh',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Chi nhánh được kích hoạt',
    type: BranchEntity,
  })

  async activate(@Param('id', ParseIntPipe) id: number) {
    return await this.branchService.activate(id);
  }

  @Patch(':id/deactivate')
  @ApiOperation({ 
    summary: 'Vô hiệu hóa chi nhánh',
    description: 'Đặt trạng thái chi nhánh thành inactive (status = 0)' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của chi nhánh',
    example: 1 
  })
  @ApiResponse({
    status: 200,
    description: 'Chi nhánh được vô hiệu hóa',
    type: BranchEntity,
  })
    async deactivate(@Param('id', ParseIntPipe) id: number) {
    return await this.branchService.deactivate(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ 
    summary: 'Xóa chi nhánh',
    description: 'Xóa chi nhánh theo ID' 
  })
  @ApiParam({ 
    name: 'id', 
    description: 'ID của chi nhánh',
    example: 1 
  })
  @ApiResponse({
    status: 204,
    description: 'Chi nhánh được xóa thành công',
  })
  @ApiResponse({ status: 404, description: 'Chi nhánh không tồn tại' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.branchService.remove(id);
  }

  @Get('statistics')
  @ApiOperation({ 
    summary: 'Thống kê chi nhánh theo trạng thái',
    description: 'Trả về thống kê số lượng chi nhánh theo từng trạng thái' 
  })
  @ApiResponse({
    status: 200,
    description: 'Thống kê chi nhánh',
    type: [Object],
  })
  getStatistics() {
    return this.branchService.getBranchStatistics();
  }

  @Get('count')
  @ApiOperation({ 
    summary: 'Đếm tổng số chi nhánh',
    description: 'Trả về tổng số chi nhánh trong hệ thống' 
  })
  @ApiResponse({
    status: 200,
    description: 'Tổng số chi nhánh',
    type: Number,
  })
  async getBranchCount() {
    return await this.branchService.getBranchCount();
  }
}