import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from '../orders/orders.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-iteam.entity';
import { Product } from '../entities/products.entity';
import { Auth } from '../entities/auth.entity';
import { NotFoundException } from '@nestjs/common';

describe('OrdersService', () => {
  let service: OrdersService;
  let ordersRepo: any;
  let orderItemsRepo: any;
  let productRepo: any;

  const mockProduct: Product = { id: 1, title: 'Product 1', price: 100 } as Product;
  const mockOrderItem: OrderItem = { id: 1, product: mockProduct, quantity: 2, price: 100 } as OrderItem;
  const mockOrder: Order = {
    id: 1,
    user: { id: 1 } as Auth,
    totalPrice: 200,
    status: 'pending',
    items: [mockOrderItem],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as Order;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: getRepositoryToken(Order),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(OrderItem),
          useValue: { create: jest.fn() },
        },
        {
          provide: getRepositoryToken(Product),
          useValue: { findOneBy: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    ordersRepo = module.get(getRepositoryToken(Order));
    orderItemsRepo = module.get(getRepositoryToken(OrderItem));
    productRepo = module.get(getRepositoryToken(Product));
  });

  describe('createOrder', () => {
    it('should create an order successfully', async () => {
      const createOrderDto = {
        totalPrice: 200,
        items: [{ productId: 1, quantity: 2 }],
      };

      productRepo.findOneBy.mockResolvedValue(mockProduct);
      ordersRepo.create.mockReturnValue({ ...mockOrder, items: [] });
      orderItemsRepo.create.mockReturnValue(mockOrderItem);
      ordersRepo.save.mockResolvedValue(mockOrder);

      const result = await service.createOrder(1, createOrderDto);

      expect(productRepo.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(orderItemsRepo.create).toHaveBeenCalled();
      expect(ordersRepo.save).toHaveBeenCalled();
      expect(result).toEqual(mockOrder);
    });

    it('should throw NotFoundException if product does not exist', async () => {
      const createOrderDto = { totalPrice: 100, items: [{ productId: 999, quantity: 1 }] };
      productRepo.findOneBy.mockResolvedValue(null);

      await expect(service.createOrder(1, createOrderDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getOrders', () => {
    it('should return all orders for user', async () => {
      ordersRepo.find.mockResolvedValue([mockOrder]);
      const result = await service.getOrders(1);

      expect(ordersRepo.find).toHaveBeenCalledWith({
        where: { user: { id: 1 } },
        relations: ['items', 'items.product'],
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual([mockOrder]);
    });
  });

  describe('getOrderById', () => {
    it('should return an order by id', async () => {
      ordersRepo.findOne.mockResolvedValue(mockOrder);
      const result = await service.getOrderById(1);

      expect(ordersRepo.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['items', 'items.product', 'user'],
      });
      expect(result).toEqual(mockOrder);
    });

    it('should throw NotFoundException if order not found', async () => {
      ordersRepo.findOne.mockResolvedValue(null);
      await expect(service.getOrderById(999)).rejects.toThrow(NotFoundException);
    });
  });
});