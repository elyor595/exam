import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-iteam.entity';
import { Product } from '../entities/products.entity';
import { Auth } from '../entities/auth.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, Product, Auth])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}