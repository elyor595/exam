import { Test, TestingModule } from '@nestjs/testing';
import { CartService } from '../cart/cart.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Cart } from '../entities/cart.entity';
import { Product } from '../entities/products.entity';
import { Auth } from '../entities/auth.entity';

describe('CartService', () => {
  let service: CartService;
  let cartRepo: any;
  let productRepo: any;

  const mockUser: Auth = { id: 1, username: 'user', email: 'user@mail.com', password: '123456' } as Auth;
  const mockProduct: Product = { id: 1, title: 'Product', description: '', price: 100 } as Product;
  const mockCartItem: Cart = { id: 1, user: mockUser, product: mockProduct, quantity: 2 } as Cart;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        {
          provide: getRepositoryToken(Cart),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Product),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    cartRepo = module.get(getRepositoryToken(Cart));
    productRepo = module.get(getRepositoryToken(Product));
  });

  describe('addToCart', () => {
    it('should return "Product not found" if product does not exist', async () => {
      productRepo.findOne.mockResolvedValue(null);
      const dto = { productId: 999, quantity: 1 };
      const result = await service.addToCart(mockUser, dto);
      expect(result).toEqual({ message: 'Product not found' });
    });

    it('should increase quantity if cart item exists', async () => {
      productRepo.findOne.mockResolvedValue(mockProduct);
      cartRepo.findOne.mockResolvedValue({ ...mockCartItem });
      cartRepo.save.mockImplementation(item => Promise.resolve(item));

      const dto = { productId: 1, quantity: 3 };
      const result = await service.addToCart(mockUser, dto);

      if ('quantity' in result) {
        expect(result.quantity).toBe(5);
        expect(cartRepo.save).toHaveBeenCalled();
      } else {
        fail('Expected Cart object, but got message');
      }
    });

    it('should create new cart item if not exists', async () => {
      productRepo.findOne.mockResolvedValue(mockProduct);
      cartRepo.findOne.mockResolvedValue(null);
      cartRepo.create.mockImplementation(dto => dto);
      cartRepo.save.mockImplementation(item => Promise.resolve({ ...item, id: 2 }));

      const dto = { productId: 1, quantity: 2 };
      const result = await service.addToCart(mockUser, dto);

      if ('id' in result) {
        expect(result.id).toBe(2);
      } else {
        fail('Expected Cart object, but got message');
      }
    });
  });

  describe('findAll', () => {
    it('should return all cart items for user', async () => {
      cartRepo.find.mockResolvedValue([mockCartItem]);
      const result = await service.findAll(mockUser);
      expect(result).toEqual([mockCartItem]);
      expect(cartRepo.find).toHaveBeenCalledWith({
        where: { user: { id: mockUser.id } },
        relations: ['product'],
      });
    });
  });

  describe('updateQuantity', () => {
    it('should return "Item not found" if cart item does not exist', async () => {
      cartRepo.findOne.mockResolvedValue(null);
      const result = await service.updateQuantity(1, mockUser, 5);
      expect(result).toEqual({ message: 'Item not found' });
    });

    it('should update quantity if item exists', async () => {
      cartRepo.findOne.mockResolvedValue({ ...mockCartItem });
      cartRepo.save.mockImplementation(item => Promise.resolve(item));

      const result = await service.updateQuantity(1, mockUser, 10);

      if ('quantity' in result) {
        expect(result.quantity).toBe(10);
        expect(cartRepo.save).toHaveBeenCalled();
      } else {
        fail('Expected Cart object, but got message');
      }
    });
  });

  describe('remove', () => {
    it('should call delete with correct params', async () => {
      cartRepo.delete.mockResolvedValue({ affected: 1 });
      const result = await service.remove(1, mockUser);
      expect(cartRepo.delete).toHaveBeenCalledWith({ id: 1, user: { id: mockUser.id } });
      expect(result).toEqual({ affected: 1 });
    });
  });

  describe('clear', () => {
    it('should delete all cart items for user', async () => {
      cartRepo.delete.mockResolvedValue({ affected: 3 });
      const result = await service.clear(mockUser);
      expect(cartRepo.delete).toHaveBeenCalledWith({ user: { id: mockUser.id } });
      expect(result).toEqual({ affected: 3 });
    });
  });
});