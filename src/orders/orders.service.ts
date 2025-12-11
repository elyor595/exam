import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-iteam.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { Auth } from '../entities/auth.entity';
import { Product } from '../entities/products.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepo: Repository<OrderItem>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  async createOrder(userId: number, createOrderDto: CreateOrderDto) {
    const user = new Auth();
    user.id = userId;

    const order = this.ordersRepo.create({
      user,
      totalPrice: createOrderDto.totalPrice,
      status: 'pending',
      items: [],
    });

    for (const itemDto of createOrderDto.items) {
      const product = await this.productRepo.findOneBy({ id: itemDto.productId });
      if (!product) throw new NotFoundException(`Product ${itemDto.productId} not found`);

      const orderItem = this.orderItemsRepo.create({
        product,
        quantity: itemDto.quantity,
        price: product.price,
        order,
      });

      order.items.push(orderItem);
    }

    return this.ordersRepo.save(order);
  }

  async getOrders(userId: number) {
    return this.ordersRepo.find({
      where: { user: { id: userId } },
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' },
    });
  }

  async getOrderById(orderId: number) {
    const order = await this.ordersRepo.findOne({
      where: { id: orderId },
      relations: ['items', 'items.product', 'user'],
    });
    if (!order) throw new NotFoundException(`Order ${orderId} not found`);
    return order;
  }
}