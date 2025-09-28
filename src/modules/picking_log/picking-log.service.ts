import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PickingActionType, PickingLogEntity, PickingStatus } from '@database/entities/picking_log.entity';
import { CreatePickingLogDto } from './dto/create-picking-log.dto';
import { UpdatePickingLogDto } from './dto/update-picking-log.dto';
import { PickingLogRepository } from '@database/repositories/picking_log.reposity';
import { PickingLogSearchDto } from './dto/filter-search-picking-log.dto';
import { PaginatedResponse } from '@common/dto';
import * as moment from 'moment';


@Injectable()
export class PickingLogService {
  constructor(
    private readonly pickingLogRepository: PickingLogRepository,
  ) {}

  async create(create_picking_log_dto: CreatePickingLogDto): Promise<PickingLogEntity> {
    if (create_picking_log_dto.quantity <= 0) {
      throw new BadRequestException('Số lượng phải lớn hơn 0');
    }

    const picking_log = this.pickingLogRepository.create({
      ...create_picking_log_dto,
      action_type: create_picking_log_dto.action_type || PickingActionType.PICK,
      status: create_picking_log_dto.status || PickingStatus.PENDING,
      picked_at: create_picking_log_dto.picked_at,
    });

    return await this.pickingLogRepository.save(picking_log);
  }

  async findAllWithPaginationAndSearch(
    search_dto: PickingLogSearchDto,
  ): Promise<PaginatedResponse<PickingLogEntity>> {
    const { page, limit, sort_order } = search_dto;
    const skip = (page - 1) * limit;
    const take = limit;
    const sort_by = search_dto.sort_by || 'id';
    const query_builder = this.buildQueryBuilder(search_dto, sort_by, sort_order);
    const total_query_builder = this.buildTotalQueryBuilder(search_dto);

    const total_items = await total_query_builder.getCount();
    const picking_logs = await query_builder.skip(skip).take(take).getMany();

    return {
      list: picking_logs,
      total_record: total_items,
      limit,
    }
  }

  private buildQueryBuilder(search_dto: PickingLogSearchDto, sort_by: string, sort_order: 'ASC' | 'DESC') {
    const query_builder = this.pickingLogRepository
      .createQueryBuilder('picking')
      .leftJoinAndSelect('picking.order', 'order')
      .leftJoinAndSelect('picking.product', 'product')
      .leftJoinAndSelect('picking.productSku', 'product_sku')
      .leftJoinAndSelect('picking.location', 'location')
      .leftJoinAndSelect('picking.employee', 'employee')
      .leftJoinAndSelect('picking.unit', 'unit')
      .orderBy(`picking.${sort_by}`, sort_order);

    const { where_conditions, parameters } = this.buildWhereConditions(search_dto);

    if (where_conditions.length > 0) {
      query_builder.where(`(${where_conditions.join(' AND ')})`, parameters);
    }

    return query_builder;
  }

  private buildTotalQueryBuilder(search_dto: PickingLogSearchDto) {
    const total_query_builder = this.pickingLogRepository
      .createQueryBuilder('picking')
      .leftJoin('picking.order', 'order')
      .leftJoin('picking.product', 'product')
      .leftJoin('picking.productSku', 'product_sku')
      .leftJoin('picking.location', 'location')
      .leftJoin('picking.employee', 'employee')
      .leftJoin('picking.unit', 'unit');

    const { where_conditions, parameters } = this.buildWhereConditions(search_dto);

    if (where_conditions.length > 0) {
      total_query_builder.where(`(${where_conditions.join(' AND ')})`, parameters);
    }

    return total_query_builder;
  }

  private buildWhereConditions(search_dto: PickingLogSearchDto) {
    const where_conditions: string[] = [];
    const parameters: any = {};

    this.addSearchCondition(search_dto.search, where_conditions, parameters);
    this.addOrderFilter(search_dto.order_id, where_conditions, parameters);
    this.addProductFilter(search_dto.product_id, where_conditions, parameters);
    this.addSkuFilter(search_dto.product_sku_id, where_conditions, parameters);
    this.addLocationFilter(search_dto.location_id, where_conditions, parameters);
    this.addEmployeeFilter(search_dto.picked_by, where_conditions, parameters);
    this.addActionTypeFilter(search_dto.action_type, where_conditions, parameters);
    this.addStatusFilter(search_dto.status, where_conditions, parameters);
    this.addDateRangeFilter(search_dto.picked_at_from, search_dto.picked_at_to, 'picked_at', where_conditions, parameters);

    return { where_conditions, parameters };
  }

  private addSearchCondition(search: string | undefined, where_conditions: string[], parameters: any) {
    if (search) {
      where_conditions.push(
        '(order.order_no ILIKE :search OR product.name ILIKE :search OR employee.full_name ILIKE :search)'
      );
      parameters.search = `%${search}%`;
    }
  }

  private addOrderFilter(order_id: number | undefined, where_conditions: string[], parameters: any) {
    if (order_id) {
      where_conditions.push('picking.order_id = :order_id');
      parameters.order_id = order_id;
    }
  }

  private addProductFilter(product_id: number | undefined, where_conditions: string[], parameters: any) {
    if (product_id) {
      where_conditions.push('picking.product_id = :product_id');
      parameters.product_id = product_id;
    }
  }

  private addSkuFilter(product_sku_id: number | undefined, where_conditions: string[], parameters: any) {
    if (product_sku_id) {
      where_conditions.push('picking.product_sku_id = :product_sku_id');
      parameters.product_sku_id = product_sku_id;
    }
  }

  private addLocationFilter(location_id: number | undefined, where_conditions: string[], parameters: any) {
    if (location_id) {
      where_conditions.push('picking.location_id = :location_id');
      parameters.location_id = location_id;
    }
  }

  private addEmployeeFilter(picked_by: number | undefined, where_conditions: string[], parameters: any) {
    if (picked_by) {
      where_conditions.push('picking.picked_by = :picked_by');
      parameters.picked_by = picked_by;
    }
  }

  private addActionTypeFilter(action_type: PickingActionType | undefined, where_conditions: string[], parameters: any) {
    if (action_type !== undefined) {
      where_conditions.push('picking.action_type = :action_type');
      parameters.action_type = action_type;
    }
  }

  private addStatusFilter(status: PickingStatus | undefined, where_conditions: string[], parameters: any) {
    if (status !== undefined) {
      where_conditions.push('picking.status = :status');
      parameters.status = status;
    }
  }

  private addDateRangeFilter(from: string | undefined, to: string | undefined, field_name: string, where_conditions: string[], parameters: any) {
    const condition = this.buildDateRangeCondition(from, to, field_name);
    if (condition) {
      where_conditions.push(condition);
      if (from) parameters[`${field_name}_from`] = from;
      if (to) parameters[`${field_name}_to`] = to;
    }
  }


  private buildDateRangeCondition(from: string | undefined, to: string | undefined, field_name: string): string | null {
    if (from && to) return `picking.${field_name} BETWEEN :${field_name}_from AND :${field_name}_to`;
    if (from) return `picking.${field_name} >= :${field_name}_from`;
    if (to) return `picking.${field_name} <= :${field_name}_to`;
    return null;
  }


  async findOne(id: number): Promise<PickingLogEntity> {
    const picking_log = await this.pickingLogRepository.findOne({
      where: { id },
      relations: ['order', 'product', 'productSku', 'location', 'employee', 'unit'],
    });

    if (!picking_log) throw new NotFoundException(`Log picking với ID ${id} không tồn tại`);
    return picking_log;
  }

  async findByOrderId(order_id: number): Promise<PickingLogEntity[]> {
    return await this.pickingLogRepository.find({
      where: { order_id },
      relations: ['product', 'productSku', 'location', 'employee'],
      order: { picked_at: 'DESC' },
    });
  }

  async findByEmployeeId(employee_id: number): Promise<PickingLogEntity[]> {
    return await this.pickingLogRepository.find({
      where: { picked_by: employee_id },
      relations: ['order', 'product', 'location'],
      order: { picked_at: 'DESC' },
    });
  }

  async update(id: number, update_picking_log_dto: UpdatePickingLogDto): Promise<PickingLogEntity> {
    const picking_log = await this.findOne(id);

    if (update_picking_log_dto.quantity !== undefined && update_picking_log_dto.quantity <= 0) {
      throw new BadRequestException('Số lượng phải lớn hơn 0');
    }

    Object.assign(picking_log, update_picking_log_dto);

    if (update_picking_log_dto.status === undefined) picking_log.status ||= PickingStatus.PENDING;
    if (update_picking_log_dto.action_type === undefined) picking_log.action_type ||= PickingActionType.PICK;

    return await this.pickingLogRepository.save(picking_log);
  }

  async remove(id: number): Promise<void> {
    const picking_log = await this.findOne(id);
    await this.pickingLogRepository.remove(picking_log);
  }

  async completePicking(id: number): Promise<PickingLogEntity> {
    const picking_log = await this.findOne(id);
    if (picking_log.status === PickingStatus.COMPLETED) {
      throw new ConflictException('Log picking đã được hoàn thành');
    }

    picking_log.status = PickingStatus.COMPLETED;
    picking_log.picked_at = moment().format('YYYY-MM-DD HH:mm:ss');

    return await this.pickingLogRepository.save(picking_log);
  }

  async cancelPicking(id: number, reason?: string): Promise<PickingLogEntity> {
    const picking_log = await this.findOne(id);
    if (picking_log.status === PickingStatus.CANCELLED) {
      throw new ConflictException('Log picking đã bị hủy');
    }

    picking_log.status = PickingStatus.CANCELLED;
    // picking_log.cancel_reason = reason;

    return await this.pickingLogRepository.save(picking_log);
  }

  async getPickingSummaryByOrder(order_id: number): Promise<any> {
    return await this.pickingLogRepository
      .createQueryBuilder('picking')
      .select([
        'product.id AS product_id',
        'product.name AS product_name',
        'SUM(picking.quantity) AS total_picked',
        'COUNT(picking.id) AS pick_count',
      ])
      .leftJoin('picking.product', 'product')
      .where('picking.order_id = :order_id', { order_id })
      .groupBy('product.id, product.name')
      .getRawMany();
  }

  async getPickingPerformanceByEmployee(employee_id: number, from_date?: string, to_date?: string): Promise<any> {
    const query = this.pickingLogRepository
      .createQueryBuilder('picking')
      .select([
        'DATE(picking.picked_at) AS pick_date',
        'COUNT(picking.id) AS pick_count',
        'SUM(picking.quantity) AS total_quantity',
      ])
      .where('picking.picked_by = :employee_id', { employee_id })
      .andWhere('picking.status = :status', { status: PickingStatus.COMPLETED })
      .groupBy('DATE(picking.picked_at)');

    if (from_date) query.andWhere('picking.picked_at >= :from_date', { from_date });
    if (to_date) query.andWhere('picking.picked_at <= :to_date', { to_date });

    return await query.orderBy('pick_date', 'DESC').getRawMany();
  }
}