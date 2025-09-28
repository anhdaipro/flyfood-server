import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Order } from './order.entity';
import { EmployeeEntity } from './employee.entity';
import { CommonEntity } from './common.entity';

@Entity('deliveries')
export class DeliveryEntity extends CommonEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.deliveries, { onDelete: 'CASCADE' })
  order: Order;

  @ManyToOne(() => EmployeeEntity, (employee) => employee.deliveries, { nullable: true })
  shipper: EmployeeEntity;

  @Column({ type: 'timestamp', nullable: true })
  delivery_date: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'text', nullable: true })
  notes: string;
}