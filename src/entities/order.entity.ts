import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Auth } from '../entities/auth.entity';
import { OrderItem } from './order-iteam.entity';
import { Payment } from './payment.entity';

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Auth, user => user.orders)
  user: Auth;

  @Column({ type: 'decimal' })
  totalPrice: number;

  @Column({ default: 'pending' })
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';

  @OneToMany(() => OrderItem, item => item.order, { cascade: true })
  items: OrderItem[];

  @OneToMany(() => Payment, payment => payment.order)
  payments: Payment[];

   @Column({ default: 'pending' })
   paymentStatus: string;

  @CreateDateColumn()
  createdAt: Date;
  
  @UpdateDateColumn()
  updatedAt: Date;
}