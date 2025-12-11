import { Test, TestingModule } from '@nestjs/testing';
import { WishlistService } from '../wishlist/wishlist.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Wishlist } from '../entities/wishlist.entity';
import { Product } from '../entities/products.entity';
import { Auth } from '../entities/auth.entity';

describe('WishlistService', () => {
  let service: WishlistService;
  let wishlistRepo: any;
  let productRepo: any;

  const mockUser: Auth = { id: 1, username: 'user' } as Auth;
  const mockProduct: Product = { id: 1, title: 'Product 1' } as Product;
  const mockWishlist: Wishlist = { id: 1, user: mockUser, product: mockProduct } as Wishlist;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WishlistService,
        {
          provide: getRepositoryToken(Wishlist),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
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

    service = module.get<WishlistService>(WishlistService);
    wishlistRepo = module.get(getRepositoryToken(Wishlist));
    productRepo = module.get(getRepositoryToken(Product));
  });

  describe('add', () => {
    it('should add a product to wishlist successfully', async () => {
      productRepo.findOne.mockResolvedValue(mockProduct);
      wishlistRepo.findOne.mockResolvedValue(null);
      wishlistRepo.create.mockReturnValue(mockWishlist);
      wishlistRepo.save.mockResolvedValue(mockWishlist);

      const dto = { productId: 1 };
      const result = await service.add(mockUser, dto);

      expect(productRepo.findOne).toHaveBeenCalledWith({ where: { id: dto.productId } });
      expect(wishlistRepo.findOne).toHaveBeenCalledWith({
        where: { user: { id: mockUser.id }, product: { id: dto.productId } },
      });
      expect(wishlistRepo.create).toHaveBeenCalledWith({ user: mockUser, product: mockProduct });
      expect(wishlistRepo.save).toHaveBeenCalledWith(mockWishlist);
      expect(result).toEqual(mockWishlist);
    });

    it('should return message if product not found', async () => {
      productRepo.findOne.mockResolvedValue(null);
      const dto = { productId: 999 };
      const result = await service.add(mockUser, dto);
      expect(result).toEqual({ message: 'Product not found' });
    });

    it('should return message if product already in wishlist', async () => {
      productRepo.findOne.mockResolvedValue(mockProduct);
      wishlistRepo.findOne.mockResolvedValue(mockWishlist);

      const dto = { productId: 1 };
      const result = await service.add(mockUser, dto);
      expect(result).toEqual({ message: 'Product already in wishlist' });
    });
  });

  describe('findAll', () => {
    it('should return all wishlist items for a user', async () => {
      wishlistRepo.find.mockResolvedValue([mockWishlist]);

      const result = await service.findAll(mockUser);

      expect(wishlistRepo.find).toHaveBeenCalledWith({
        where: { user: { id: mockUser.id } },
        relations: ['product'],
      });
      expect(result).toEqual([mockWishlist]);
    });
  });

  describe('remove', () => {
    it('should remove a wishlist item', async () => {
      wishlistRepo.delete.mockResolvedValue({ affected: 1 });

      const result = await service.remove(1, mockUser);

      expect(wishlistRepo.delete).toHaveBeenCalledWith({ id: 1, user: { id: mockUser.id } });
      expect(result).toEqual({ affected: 1 });
    });
  });
});